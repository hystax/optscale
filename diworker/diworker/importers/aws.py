#!/usr/bin/env python
import csv
import logging
import math
import os
import re
import pyarrow
import zipfile
import json
from collections import defaultdict, OrderedDict
from datetime import datetime, timedelta, timezone
from functools import cached_property

from diworker.diworker.cache.aws_report_cache import AWSReportCache
from diworker.diworker.importers.base import CSVBaseReportImporter
import tools.optscale_time as opttime
import pyarrow.parquet as pq

LOG = logging.getLogger(__name__)
CHUNK_SIZE = 200
IGNORE_EXPENSE_TYPES = ['Credit']
RI_PLATFORMS = [
    'Linux/UNIX',
    'Linux with SQL Server Standard',
    'Linux with SQL Server Web',
    'Linux with SQL Server Enterprise',
    'SUSE Linux',
    'Red Hat Enterprise Linux',
    'Red Hat Enterprise Linux with HA',
    'Windows',
    'Windows with SQL Server Standard',
    'Windows with SQL Server Web',
    'Windows with SQL Server Enterprise',
]
SERVICE_TAGS_MAP = {
    'user_name': 'user:Name',
    'aws_cloudformation_stack_id': 'aws:cloudformation:stack-id',
    'aws_cloudformation_logical_id': 'aws:cloudformation:logical-id',
    'aws_cloudformation_stack_name': 'aws:cloudformation:stack-name',
    'aws_created_by': 'aws:createdBy',
}
SERVICE_TAG_PREFIXES = ['aws', 'user', 'cloudformation']
# This map is needed for proper extraction of nested objects
# format: {field_name_prefix: (is_lowercase, [case exceptions])}
AWS_CUR_PREFIX_MAP = {
    'identity': (False, []),
    'bill': (False, []),
    'discount': (False, []),
    'line_item': (False, []),
    'product': (True, ['product_name', 'purchase_option', 'size_flex']),
    'pricing': (True, ['rate_code', 'rate_id', 'purchase_option',
                       'offering_class', 'lease_contract_length']),
    'reservation': (False, []),
    'savings_plan': (False, []),
    'resource_tags': (False, []),
    'cost_category': (False, []),
}
EDP_DISCOUNTS = ['discount/EdpDiscount', 'discount/PrivateRateDiscount']


class AWSReportImporter(CSVBaseReportImporter):
    ITEM_TYPE_ID_FIELDS = {
        'Tax': ['lineItem/TaxType', 'product/ProductName'],
        'Usage': ['lineItem/ProductCode', 'lineItem/Operation',
                  'product/region'],
    }
    STORAGE_LENS_TYPE = 'StorageLens'

    def has_shared_credentials(self):
        # assumed role accounts use the service credentials
        return bool(self.cloud_acc['config'].get('assume_role_account_id'))

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.main_resources_product_family_map = {
            'Bucket': ['Storage', 'Data Transfer', 'Fee'],
            'Instance': ['Compute Instance', 'Stopped Instance'],
            'Snapshot': ['Storage Snapshot'],
            'Volume': ['Storage'],
            'Savings Plan': [],
            'Reserved Instances': [],
            'Load Balancer': []
        }
        self.import_start_ts = int(opttime.utcnow().timestamp())
        # region filters by cloud account id, see get_linked_account_map
        self._region_filters = {}

    @cached_property
    def report_cache(self):
        return AWSReportCache()

    @cached_property
    def strip_edp(self):
        result = self.config_cl.get("/force_aws_edp_strip").value
        return result if result == "True" else False

    @cached_property
    def use_edp_discount(self):
        return self.cloud_acc['config'].get('use_edp_discount', False)

    @staticmethod
    def _get_region_filter(config):
        included = config.get('included_regions')
        excluded = config.get('excluded_regions')
        if included:
            return ('include', set(included))
        elif excluded:
            return ('exclude', set(excluded))
        return None

    def _is_region_allowed(self, cloud_account_id, region):
        region_filter = self._region_filters.get(cloud_account_id)
        if not region or region_filter is None:
            return True
        mode, regions = region_filter
        return region in regions if mode == 'include' else region not in regions

    @staticmethod
    def short_resource_id(resource_id):
        return resource_id[resource_id.find('/') + 1:]

    @staticmethod
    def unzip_report(report_path, dest_dir):
        LOG.info('Extracting %s as zip archive to %s', report_path, dest_dir)
        if zipfile.is_zipfile(report_path):
            with zipfile.ZipFile(report_path, 'r') as f_zip:
                if len(f_zip.filelist) > 1:
                    raise Exception('zip excepted to have one file inside')
                f_zip.extractall(dest_dir)
                new_report_path = os.path.join(
                    dest_dir, f_zip.filelist[0].filename)

            return new_report_path

    @staticmethod
    def to_camel_case(snake_str):
        return "".join(x.capitalize() for x in snake_str.split("_"))

    @staticmethod
    def to_lower_case(snake_str):
        return snake_str[0].lower() + snake_str[1:]

    def prepare_one_file(self, date, report):
        target_path = self.get_new_report_path(date)
        cloud_key = self._get_file_key(report)

        try:
            cached_path = self.report_cache.get_or_download(
                self.cloud_acc['config'].get('bucket_name', ''), cloud_key,
                self._get_file_etag(report),
                lambda destination: self.cloud_adapter.download_report_file(
                    cloud_key, destination))
            self.report_cache.link(cached_path, target_path)
        except Exception as exc:
            LOG.warning('AWS CUR cache unavailable for %s: %s', cloud_key, exc)
            return super().prepare_one_file(date, report)

        self.report_files[date].append(target_path)
        self.report_file_keys[target_path] = cloud_key
        self.report_cloud_etags[cloud_key] = self._get_file_etag(report)
        self.unpack_report_files()
        return self.report_files[date][-1]

    def unpack_report(self, report_file, date):
        dest_dir = self.get_new_report_path(date)
        if os.path.islink(report_file):
            cached_path = os.path.realpath(report_file)
            try:
                unpacked_path = self.report_cache.get_or_unpack(
                    cached_path,
                    lambda directory: self.unzip_report(cached_path, directory)
                    if zipfile.is_zipfile(cached_path) else self.gunzip_report(
                        cached_path, directory))
                report_path = os.path.join(dest_dir, os.path.basename(unpacked_path))
                self.report_cache.link(unpacked_path, report_path)
                os.remove(report_file)
                return report_path
            except Exception as exc:
                LOG.warning('AWS CUR unpack cache unavailable for %s: %s',
                            report_file, exc)

        os.makedirs(dest_dir, exist_ok=True)
        if zipfile.is_zipfile(report_file):
            new_report_path = self.unzip_report(report_file, dest_dir)
        else:
            new_report_path = self.gunzip_report(report_file, dest_dir)
        if new_report_path:
            os.remove(report_file)
            return new_report_path
        return report_file

    def unpack_report_files(self):
        for date, reports in self.report_files.items():
            new_reports = []
            for old_path in reports:
                new_path = self.unpack_report(old_path, date)
                if new_path != old_path and old_path in self.report_file_keys:
                    self.report_file_keys[new_path] = self.report_file_keys.pop(
                        old_path)
                new_reports.append(new_path)
            self.report_files[date] = new_reports

    @staticmethod
    def get_unique_field_list(include_date=True):
        # todo: if this is not enough, we may lose data on raw import
        # we need functional testing. at least verify count of records after
        # import. also total sum from CSV must match total sum for clean records
        unique_list = [
            'lineItem/LineItemDescription',
            'lineItem/LineItemType',
            'lineItem/UsageType',
            'lineItem/Operation',
            'lineItem/ProductCode',
            'lineItem/ResourceId',
            'cloud_account_id',
            'lineItem/AvailabilityZone',
            'savingsPlan/SavingsPlanARN',
            'reservation/ReservationARN'
            'bill/BillingPeriodStartDate',
            'resource_id'
        ]
        if include_date:
            unique_list.extend([
                'lineItem/UsageStartDate',
                'start_date'
            ])
        return unique_list

    def get_update_fields(self):
        return [
            'discount/EdpDiscount',
            'lineItem/BlendedRate',
            'lineItem/BlendedCost',
            'lineItem/UnblendedRate',
            'lineItem/UnblendedCost',
            'lineItem/UsageEndDate',
            'lineItem/UsageAmount',
            'savingsPlan/SavingsPlanEffectiveCost',
            'reservation/EffectiveCost',
            'pricing/publicOnDemandCost',
            'savingPlan/UsedCommitment',
            'savingsPlan/SavingsPlanRate',
            'reservation/UnusedQuantity',
            'reservation/UnusedRecurringFee',
            'reservation/UnusedAmortizedUpfrontFeeForBillingPeriod',
            'reservation/AmortizedUpfrontFeeForBillingPeriod',
            'end_date',
            'cost'
        ]

    def get_current_reports(self, reports_groups, previous_states):
        current_reports = defaultdict(list)
        for date, reports in reports_groups.items():
            if any(self._etag_changed(r, previous_states) for r in reports):
                LOG.info('Group selected (etag changed): %s', date)
                current_reports[date].extend(reports)
            else:
                LOG.info('Group skipped (etag unchanged): %s', date)
        total = sum(len(r) for r in current_reports.values())
        total_checked = sum(len(r) for r in reports_groups.values())
        LOG.info('Selected %d/%d files for import', total, total_checked)
        return current_reports

    def get_raw_upsert_filters(self, expense):
        filters = super().get_raw_upsert_filters(expense)
        filters.update({
            '$or': [
                {'report_identity': {'$ne': self.report_identity}},
                {'_rec_n': expense['_rec_n']}
            ]
        })
        return filters

    def get_linked_account_map(self):
        cloud_acc = self.cloud_acc
        org_id = cloud_acc['organization_id']
        _, linked_accs = self.rest_cl.cloud_account_list(
            org_id, only_linked=True, auto_import=True, type='aws_cnr')
        account_id_ca_id_map = {x['account_id']: x['id']
                                for x in linked_accs['cloud_accounts']}
        account_id_ca_id_map[cloud_acc['account_id']] = self.cloud_acc_id
        # the report contains expenses of linked accounts, each account is
        # filtered by its own regions settings
        self._region_filters = {
            x['id']: self._get_region_filter(x.get('config') or {})
            for x in linked_accs['cloud_accounts']}
        self._region_filters[self.cloud_acc_id] = self._get_region_filter(
            cloud_acc['config'])
        return account_id_ca_id_map

    def load_report(self, report_path, account_id_ca_id_map, report_key=None):
        skipped_accounts = set()
        billing_period = None
        LOG.info('loading report %s', report_path)

        try:
            billing_period, skipped_accounts = self.load_parquet_report(
                report_path, account_id_ca_id_map, billing_period,
                skipped_accounts, report_key=report_key)
        except pyarrow.lib.ArrowInvalid as exc:
            LOG.warning(
                f"Could not open source file as Parquet {report_path}: "
                f"{str(exc)}. Will try to open it as CSV")
            billing_period, skipped_accounts = self.load_csv_report(
                report_path, account_id_ca_id_map, billing_period,
                skipped_accounts, report_key=report_key)

        if billing_period:
            self.billing_periods.add(billing_period)
        if len(skipped_accounts) > 0:
            LOG.warning('Import skipped for following accounts: %s. Looks like '
                        'credentials for them weren\'t added or added '
                        'incorrectly or they are not marked as linked',
                        skipped_accounts)

    def update_raw_records(self, chunk):
        for row in chunk:
            # TODO: OS-5444
            # pymongo InsertOne fails on '.' in key, while UpdateOne splits
            # key by dot and saves as dict, ex.:
            #     {"resourceTags/user:test.dot": 1} ->
            #         {"resourceTags/user:test": {"dot": 1}}
            def split_dot_keys(key, value):
                result = {key: value}
                if '.' in key:
                    result.pop(key)
                    parts = key.split('.', 1)
                    result[parts[0]] = split_dot_keys(parts[1], value)
                    return result
                return result

            tags = {k: v for k, v in row.items() if
                    k.startswith('resourceTags')}
            for k, v in tags.items():
                row.pop(k)
                row.update(split_dot_keys(k, v))
            row['report_identity'] = self.report_identity
        super().update_raw_records(chunk)

    @staticmethod
    def _is_flavor_usage(expense):
        usage_type = expense.get('lineItem/UsageType', '')
        service_code = expense.get('product/servicecode', '')
        description = expense.get('lineItem/LineItemDescription', '')
        item_type = expense.get('lineItem/LineItemType', '')
        return (
            (service_code == 'AmazonECS' and 'Fargate' in usage_type) or
            (service_code == 'AmazonSageMaker' and (
                'ml.' in description or item_type == 'SavingsPlanNegation')) or
            (service_code == 'AWSLambda' and 'Lambda-GB-Second' in usage_type) or
            ('BoxUsage' in usage_type)
        )

    def _set_resource_id(self, expense):
        item_res_id = expense.get('lineItem/ResourceId', '')
        if (expense.get('resource_id') is None or (
                # move SavingsPlanCoveredUsage expenses from applied
                # resource to 'Savings Plan' resource
                expense.get(
                    'lineItem/LineItemType') == 'SavingsPlanCoveredUsage' and
                expense.get('savingsPlan/SavingsPlanARN'))):
            res_id = self.compose_resource_id(expense)
            if res_id:
                expense['resource_id'] = res_id
        elif 'elasticloadbalancing:' in item_res_id:
            # classic load balancer resources may have the same value of name
            # in different regions, so use full resource_id
            expense['resource_id'] = item_res_id

    def _to_csv_tag(self, prefix, tag, root=True):
        if root and tag in SERVICE_TAGS_MAP:
            return f'{prefix}{SERVICE_TAGS_MAP[tag]}'
        subprefix = next((
            s for s in SERVICE_TAG_PREFIXES if tag.startswith(s)
        ), None)
        if not subprefix:
            return f'{prefix}{tag}'
        subkey = f'{tag[len(subprefix) + 1:]}'
        return self._to_csv_tag(f'{prefix}{subprefix}:', subkey, False)

    def _get_legacy_csv_key(self, old_key):
        key = next((
            s for s in AWS_CUR_PREFIX_MAP.keys() if old_key.startswith(f'{s}_')
        ), None)
        if not key:
            return old_key
        prefix = self.to_lower_case(self.to_camel_case(key))
        subkey = old_key[len(key) + 1:]
        if not subkey:
            return prefix
        if key == 'resource_tags':
            return self._to_csv_tag(f'{prefix}/', subkey)
        else:
            to_lower, exceptions = AWS_CUR_PREFIX_MAP[key]
            new_key = self.to_camel_case(subkey)
            if subkey in exceptions:
                to_lower = not to_lower
            if to_lower:
                new_key = self.to_lower_case(new_key)
        return f'{prefix}/{new_key}'

    def _extract_nested_objects(self, obj, parquet=False):
        updates = defaultdict(dict)
        removed_keys = set()
        # extract nested objects
        for k in AWS_CUR_PREFIX_MAP.keys():
            values = obj.get(k)
            if not values:
                continue
            if parquet:
                for n, vals in values.items():
                    if isinstance(vals, list):
                        for postfix, value in vals:
                            snake_key = f'{k}_{postfix}'
                            csv_key = self._get_legacy_csv_key(snake_key)
                            updates[csv_key][n] = value
                        removed_keys.add(k)
            else:
                try:
                    nested_objects = json.loads(values)
                except Exception:
                    continue
                for new_key, new_value in nested_objects.items():
                    snake_key = f'{k}_{new_key}'
                    csv_key = self._get_legacy_csv_key(snake_key)
                    updates[csv_key] = new_value
                removed_keys.add(k)
        for k in removed_keys:
            obj.pop(k)
        obj.update(updates)
        return obj

    def _convert_to_legacy_csv_columns(self, columns, dict_format=False):
        if not dict_format:
            return [self._get_legacy_csv_key(col) for col in columns]
        return {col: self._get_legacy_csv_key(col) for col in columns}

    def load_csv_report(self, report_path, account_id_ca_id_map,
                        billing_period, skipped_accounts, report_key=None):
        date_start = opttime.utcnow()
        with open(report_path, newline='') as csvfile:
            reader = csv.DictReader(csvfile)
            reader.fieldnames = self._convert_to_legacy_csv_columns(
                reader.fieldnames)
            chunk = []
            record_number = 0
            for row in reader:
                row = self._extract_nested_objects(row)
                if billing_period is None:
                    billing_period = row['bill/BillingPeriodStartDate']
                    LOG.info('detected billing period: %s', billing_period)

                if len(chunk) == CHUNK_SIZE:
                    self.update_raw_records(chunk)
                    chunk = []
                    now = opttime.utcnow()
                    if (now - date_start).total_seconds() > 60:
                        LOG.info('report %s: processed %s rows',
                                 report_path, record_number)
                        date_start = now

                cloud_account_id = account_id_ca_id_map.get(
                    row['lineItem/UsageAccountId'])
                if cloud_account_id is None:
                    skipped_accounts.add(row['lineItem/UsageAccountId'])
                    continue

                self.detected_cloud_accounts.add(cloud_account_id)
                # region may be specified only in region code for CUR 2.0
                region = (row.get('product/region') or
                          row.get('product/regionCode'))
                if not self._is_region_allowed(cloud_account_id, region):
                    continue
                record_number += 1
                row['_rec_n'] = record_number
                row['cloud_account_id'] = cloud_account_id
                if 'lineItem/ResourceId' in row:
                    row['resource_id'] = self.short_resource_id(
                        row['lineItem/ResourceId'])
                start_date = self._datetime_from_expense(
                    row, 'lineItem/UsageStartDate').replace(
                    hour=0, minute=0, second=0)
                # RIFee is created once a month and is updated every day
                if (start_date < self.min_date_import_threshold and
                        row['lineItem/LineItemType'] != 'RIFee'):
                    continue
                row['start_date'] = start_date
                row['end_date'] = self._datetime_from_expense(
                    row, 'lineItem/UsageEndDate')
                row['cost'] = float(row['lineItem/BlendedCost']) if row[
                    'lineItem/BlendedCost'] else 0
                if self.use_edp_discount:
                    for field in EDP_DISCOUNTS:
                        row['cost'] += float(row.get(field) or 0)
                elif self.strip_edp:
                    for field in EDP_DISCOUNTS:
                        row.pop(field, None)
                if self._is_flavor_usage(row):
                    row['box_usage'] = True
                for k, v in row.copy().items():
                    if v == '':
                        del row[k]
                self._set_resource_id(row)
                row['created_at'] = self.import_start_ts
                if report_key is not None:
                    row['report_key'] = report_key
                chunk.append(row)

            if chunk:
                self.update_raw_records(chunk)
        return billing_period, skipped_accounts

    def _get_rows_skipped_by_region(self, expense_chunk, account_id_ca_id_map):
        # filter rows before processing of columns
        skipped_rows = set()
        if not any(self._region_filters.values()):
            return skipped_rows
        regions = expense_chunk.get('product/region', {})
        region_codes = expense_chunk.get('product/regionCode', {})
        for n, account_id in expense_chunk.get(
                'lineItem/UsageAccountId', {}).items():
            # region may be specified only in region code for CUR 2.0, empty
            # value may be presented as None or NaN
            region = next((r for r in (regions.get(n), region_codes.get(n))
                           if r and isinstance(r, str)), None)
            cloud_account_id = account_id_ca_id_map.get(account_id)
            if not self._is_region_allowed(cloud_account_id, region):
                self.detected_cloud_accounts.add(cloud_account_id)
                skipped_rows.add(n % CHUNK_SIZE)
        return skipped_rows

    def load_parquet_report(self, report_path, account_id_ca_id_map,
                            billing_period, skipped_accounts, report_key=None):
        date_start = opttime.utcnow()
        dataframe = pq.read_pandas(report_path).to_pandas()
        new_columns = self._convert_to_legacy_csv_columns(
            dataframe.columns, dict_format=True)
        dataframe.rename(columns=new_columns, inplace=True)
        for i in range(0, dataframe.shape[0], CHUNK_SIZE):
            expense_chunk = self._extract_nested_objects(
                dataframe.iloc[i:i + CHUNK_SIZE, :].to_dict(), parquet=True)
            if billing_period is None:
                # should be detected even if all rows are skipped
                billing_period = next((
                    v for v in expense_chunk.get(
                        'bill/BillingPeriodStartDate', {}).values() if v), None)
                if hasattr(billing_period, 'timestamp'):
                    billing_period = billing_period.strftime(
                        '%Y-%m-%dT%H:%M:%SZ')
                if billing_period:
                    LOG.info('detected billing period: %s', billing_period)
            chunk = [{'cost': 0} for _ in range(0, CHUNK_SIZE)]
            skipped_rows = self._get_rows_skipped_by_region(
                expense_chunk, account_id_ca_id_map)
            for field_name, values_dict in expense_chunk.items():
                for n, value in values_dict.items():
                    expense_num = n % CHUNK_SIZE
                    if expense_num in skipped_rows:
                        continue
                    chunk[expense_num]['_rec_n'] = n
                    if hasattr(value, 'timestamp'):
                        value = value.strftime('%Y-%m-%dT%H:%M:%SZ')
                    if field_name == 'lineItem/UsageAccountId':
                        cloud_account_id = account_id_ca_id_map.get(value)
                        if cloud_account_id is None:
                            skipped_accounts.add(value)
                            skipped_rows.add(expense_num)
                            continue
                        chunk[expense_num]['cloud_account_id'] = cloud_account_id
                        self.detected_cloud_accounts.add(cloud_account_id)
                    elif field_name == 'lineItem/ResourceId' and value:
                        chunk[expense_num][
                            'resource_id'] = self.short_resource_id(value)
                    elif field_name == 'lineItem/UsageStartDate':
                        start_date = self._datetime_from_value(value).replace(
                            hour=0, minute=0, second=0)
                        chunk[expense_num]['start_date'] = start_date
                    elif field_name == 'lineItem/UsageEndDate':
                        chunk[expense_num]['end_date'] = self._datetime_from_value(
                            value)
                    elif field_name == 'lineItem/BlendedCost':
                        chunk[expense_num]['cost'] = float(value) if value else 0
                    elif field_name in EDP_DISCOUNTS:
                        if self.use_edp_discount:
                            chunk[expense_num]['cost'] += float(value or 0)
                        elif self.strip_edp:
                            continue
                    elif field_name == 'lineItem/UsageType':
                        if value and 'BoxUsage' in value:
                            chunk[expense_num]['box_usage'] = True
                    if isinstance(value, float) and math.isnan(value):
                        value = 0
                    if value:
                        chunk[expense_num][field_name] = value

            expenses = [x for x in chunk
                        if chunk.index(x) not in skipped_rows and
                        x.get('cloud_account_id') is not None and
                        # RIFee is created once a month and is updated every day
                        (x['start_date'] >= self.min_date_import_threshold or
                         x['lineItem/LineItemType'] == 'RIFee')]
            for expense in expenses:
                expense['created_at'] = self.import_start_ts
                if report_key is not None:
                    expense['report_key'] = report_key
                if self._is_flavor_usage(expense):
                    expense['box_usage'] = True
                self._set_resource_id(expense)
            if expenses:
                self.update_raw_records(expenses)
                now = opttime.utcnow()
                if (now - date_start).total_seconds() > 60:
                    LOG.info('report %s: processed %s rows', report_path, i)
                    date_start = now
        return billing_period, skipped_accounts

    def collect_tags(self, expense):
        raw_tags = {}

        def _extract_tag_name(tag_key, prefix_symbol):
            prefix_len = tag_key.find(prefix_symbol) + 1
            return tag_key[prefix_len:]

        for k, v in expense.items():
            if (not k.startswith('resourceTags') and
                    not k.startswith('resource_tags')):
                continue
            if k != 'resourceTags/user:Name':
                if k.startswith('resourceTags/aws'):
                    name = _extract_tag_name(k, '/')
                else:
                    name = _extract_tag_name(k, ':')
                raw_tags[name] = v
        tags = self.extract_tags(raw_tags)
        return tags

    @staticmethod
    def _datetime_from_expense(expense, key):
        value = expense[key]
        if isinstance(value, str):
            return AWSReportImporter._datetime_from_value(expense[key])
        return value.replace(tzinfo=timezone.utc)

    @staticmethod
    def _datetime_from_value(value):
        dt_format = '%Y-%m-%dT%H:%M:%SZ'
        if re.match(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z", value):
            dt_format = '%Y-%m-%dT%H:%M:%S.%fZ'
        return datetime.strptime(value, dt_format).replace(tzinfo=timezone.utc)

    def get_resource_info_from_expenses(self, expenses, resource_type=None):
        name = None
        resource_type = resource_type
        region = None
        last_region = None
        service_name = None
        first_seen = datetime.now(tz=timezone.utc)
        tags = {}
        family_region_map = {}
        fake_cad_extras = {}
        meta_dict = {}
        last_seen = datetime.fromtimestamp(0).replace(tzinfo=timezone.utc)
        os_type = None
        preinstalled = None
        payment_option = None
        offering_type = None
        purchase_term = None
        applied_region = None
        start = None
        end = None
        instance_type = None
        platform = None
        zone = None

        for e in expenses:
            start_date = self._datetime_from_expense(
                e, 'start_date')
            if start_date and start_date < first_seen:
                first_seen = start_date
            end_date = self._datetime_from_expense(
                e, 'lineItem/UsageEndDate')
            if end_date and end_date > last_seen:
                last_seen = end_date

            product = e.get('lineItem/ProductCode')
            if product and any(k in product.lower() for k in ['aws', 'amazon']):
                service_name = product
            elif service_name is None:
                service_name = e.get('bill/BillingEntity')

            name = e.get('resourceTags/user:Name') or name
            product_family = e.get('product/productFamily')
            tags.update(self.collect_tags(e))
            operation = e.get('lineItem/Operation')
            if operation == self.STORAGE_LENS_TYPE:
                resource_type = self.STORAGE_LENS_TYPE
            elif resource_type not in self.main_resources_product_family_map.keys():
                resource_type = self.get_resource_type(e, resource_type)
            last_region = e.get('product/region')
            fake_cad_extras.update(self._get_fake_cad_extras(e))

            family_value_list = self.main_resources_product_family_map.get(
                resource_type, [])
            if family_value_list and last_region and product_family:
                for family in family_value_list:
                    if family in product_family:
                        family_region_map[family] = last_region
                        break

            if resource_type == 'Instance':
                if not os_type and 'product/operatingSystem' in e:
                    os_type = e['product/operatingSystem']
                    meta_dict['os'] = os_type
                if not preinstalled and 'product/preInstalledSw' in e:
                    preinstalled = e['product/preInstalledSw']
                    meta_dict['preinstalled'] = preinstalled
            elif resource_type == 'Load Balancer':
                name = self.short_resource_id(e['resource_id'])
            elif resource_type == 'Savings Plan':
                if not payment_option and 'savingsPlan/PaymentOption' in e:
                    payment_option = e['savingsPlan/PaymentOption']
                    meta_dict['payment_option'] = payment_option
                if not offering_type and 'savingsPlan/OfferingType' in e:
                    offering_type = e['savingsPlan/OfferingType']
                    meta_dict['offering_type'] = offering_type
                if not purchase_term and 'savingsPlan/PurchaseTerm' in e:
                    purchase_term = e['savingsPlan/PurchaseTerm']
                    meta_dict['purchase_term'] = purchase_term
                if not applied_region and 'savingsPlan/Region' in e:
                    applied_region = e['savingsPlan/Region']
                    meta_dict['applied_region'] = applied_region
                if not start and 'savingsPlan/StartTime' in e:
                    try:
                        start = int(self._datetime_from_value(
                            e['savingsPlan/StartTime']).timestamp())
                        meta_dict['start'] = start
                    except (TypeError, ValueError):
                        pass
                if not end and 'savingsPlan/EndTime' in e:
                    try:
                        end = int(self._datetime_from_value(
                            e['savingsPlan/EndTime']).timestamp())
                        meta_dict['end'] = end
                    except (TypeError, ValueError):
                        pass
            elif resource_type == 'Reserved Instances':
                if not payment_option and 'pricing/PurchaseOption' in e:
                    payment_option = e['pricing/PurchaseOption']
                    meta_dict['payment_option'] = payment_option
                if not offering_type and 'pricing/OfferingClass' in e:
                    offering_type = e['pricing/OfferingClass']
                    meta_dict['offering_type'] = offering_type
                if not purchase_term and 'pricing/LeaseContractLength' in e:
                    purchase_term = e['pricing/LeaseContractLength']
                    meta_dict['purchase_term'] = purchase_term
                if not start and 'reservation/StartTime' in e:
                    try:
                        start = int(self._datetime_from_value(
                            e['reservation/StartTime']).timestamp())
                        meta_dict['start'] = start
                    except (TypeError, ValueError):
                        pass
                if not end and 'reservation/EndTime' in e:
                    try:
                        end = int(self._datetime_from_value(
                            e['reservation/EndTime']).timestamp())
                        meta_dict['end'] = end
                    except (TypeError, ValueError):
                        pass
                if not instance_type and 'lineItem/UsageType' in e:
                    instance_type = e['lineItem/UsageType'].split(
                        ':')[-1]
                    meta_dict['instance_type'] = instance_type
                if not platform and 'lineItem/LineItemDescription' in e:
                    platform = e['lineItem/LineItemDescription']
                    for ri_platform in RI_PLATFORMS:
                        if ri_platform in platform:
                            meta_dict['platform'] = ri_platform
                            break
                if not zone and 'reservation/AvailabilityZone' in e:
                    zone = e['reservation/AvailabilityZone']
                    meta_dict['instance_type'] = zone
        for product_family_value in self.main_resources_product_family_map.get(
                resource_type, []):
            family_region = family_region_map.get(product_family_value, None)
            if family_region:
                region = family_region
                break
        if region is None:
            region = last_region
        if last_seen < first_seen:
            last_seen = first_seen

        if resource_type in ['Reserved Instances', 'Savings Plan']:
            name = None
            tags = {}

        info = {
            'name': name,
            'type': resource_type,
            'region': region,
            'service_name': service_name,
            'tags': tags,
            'first_seen': int(first_seen.timestamp()),
            'last_seen': int(last_seen.timestamp()),
            **fake_cad_extras,
            **meta_dict
        }
        LOG.debug('Detected resource info: %s', info)
        return info

    @staticmethod
    def get_resource_type(raw_expense, resource_type):
        item_type = raw_expense.get('lineItem/LineItemType')
        usage_type = raw_expense.get('lineItem/UsageType')
        operation = raw_expense.get('lineItem/Operation')
        tax_type = raw_expense.get('lineItem/TaxType')
        product = raw_expense.get('lineItem/ProductCode')
        product_family = raw_expense.get('product/productFamily')
        product_name = raw_expense.get('product/ProductName')
        resource_id = raw_expense.get('lineItem/ResourceId')
        ri_id = raw_expense.get('reservation/ReservationARN')
        sp_id = raw_expense.get('savingsPlan/SavingsPlanARN')
        ip_address_type = 'IP Address'
        nat_gateway_type = 'NAT Gateway'
        instance_type = 'Instance'
        snapshot_type = 'Snapshot'
        volume_type = 'Volume'
        bucket_type = 'Bucket'
        sp_type = 'Savings Plan'
        ri_type = 'Reserved Instances'
        lb_type = 'Load Balancer'

        def extract_type_by_product_type(res_type):
            return product_family and res_type in product_family

        def extract_data_transfer():
            return (resource_id and 'natgateway' not in resource_id and
                    product_family and 'Data Transfer' in product_family)

        resource_type_map = OrderedDict()
        if tax_type:
            resource_type_map[tax_type] = item_type == 'Tax'
        resource_type_map.update({
            nat_gateway_type: extract_type_by_product_type(nat_gateway_type),
            instance_type: (usage_type and operation and
                            'SavingsPlan' not in item_type and
                            (extract_type_by_product_type(instance_type) or
                             extract_data_transfer()) and
                            ('BoxUsage' in usage_type or instance_type in
                             operation)),
            snapshot_type: usage_type and operation and (
                    snapshot_type in usage_type or snapshot_type in operation),
            volume_type: usage_type and volume_type in usage_type,
            'Bucket': product and 'AmazonS3' in product and (
                    bool(resource_id) and bucket_type in operation),
            ip_address_type: (extract_type_by_product_type(ip_address_type) or
                              usage_type and 'PublicIP' in usage_type),
            sp_type: bool(sp_id) and 'SavingsPlan' in item_type,
            ri_type: bool(ri_id),
            lb_type: (extract_type_by_product_type(lb_type) or
                      product_name == 'Elastic Load Balancing'),
            'Other': (tax_type or resource_type or product_family or
                      usage_type or item_type)
        })
        resource_type_keys = [k for k, v in resource_type_map.items()
                              if v is True]
        return (resource_type_keys[0] if resource_type_keys else
                resource_type_map.get('Other'))

    def get_resource_info_map(self, chunk):
        regular_res_info_map = {}
        sp_covered_chunk = defaultdict(list)
        for r_id, expenses in chunk.items():
            # collect regular resources infos
            regular_res_info_map[r_id] = self.get_resource_info_from_expenses(
                expenses)

            # collect instances covered by SP info map to create them due to
            # these instances may not have own raw expenses as their expenses
            # are related to SP resource
            for exp in expenses:
                if exp['lineItem/LineItemType'] == 'SavingsPlanCoveredUsage':
                    resource_id = self.short_resource_id(
                        exp['lineItem/ResourceId'])
                    sp_covered_chunk[resource_id].append(exp)

        # use predefined resource type to avoid detecting SP fields
        info_map = {
            r_id: self.get_resource_info_from_expenses(
                expenses, resource_type='Instance')
            for r_id, expenses in sp_covered_chunk.items()
        }
        info_map.update(regular_res_info_map)
        return info_map

    def _update_imported_raw_interval(self, expense):
        if (expense['start_date'] < self.min_date_import_threshold and
                expense.get('lineItem/LineItemType') == 'RIFee'):
            # diworker update RIFee expenses on every import no matter on
            # start_date, so can't use its start_date for clearing rudiments
            return
        super()._update_imported_raw_interval(expense)

    def clean_expenses_for_resource(self, resource_id, expenses):
        clean_expenses = {}
        for e in expenses:
            start_date = self._datetime_from_expense(
                e, 'start_date')
            end_date = self._datetime_from_expense(
                e, 'lineItem/UsageEndDate')
            # end date may point to the 00:00 on the next day,
            # so to avoid confusion removing one second
            end_date -= timedelta(seconds=1)
            days = (end_date - start_date).days + 1
            for d in range(days):
                date = start_date + timedelta(days=d)
                day = date.replace(hour=0, minute=0, second=0, microsecond=0)
                if day in clean_expenses:
                    clean_expenses[day]['cost'] += float(
                        e['lineItem/BlendedCost']) / days
                else:
                    clean_expenses[day] = {
                        'date': day,
                        'cost': float(e['lineItem/BlendedCost']) / days,
                        'resource_id': resource_id,
                        'cloud_account_id': e['cloud_account_id']
                    }
        return clean_expenses

    @staticmethod
    def _get_group_by_day_pipeline():
        unique_keys = AWSReportImporter.get_unique_field_list(
            include_date=False)
        day_group_id_pipeline = {k: '$%s' % k for k in unique_keys}
        day_group_id_pipeline.update({
            'start_date': {
                'month': {'$month': "$start_date"},
                'day': {'$dayOfMonth': "$start_date"},
                'year': {'$year': "$start_date"},
            },
            'end_date': {
                'month': {'$month': "$end_date"},
                'day': {'$dayOfMonth': "$end_date"},
                'year': {'$year': "$end_date"},
            },
            'resource_id': '$resource_id',
        })
        day_group_pipeline = {
            '_id': day_group_id_pipeline,
            "root": {"$first": "$$ROOT"},
            'resource_id': {'$first': "$resource_id"},
            'lineItem/UsageStartDate': {"$min": "$start_date"},
            'lineItem/UsageEndDate': {"$max": "$end_date"},
            'lineItem/BlendedCost': {'$sum': '$cost'}
        }
        return day_group_pipeline

    def get_resource_ids(self, cloud_account_id, billing_period):
        filters = {
            'cloud_account_id': cloud_account_id,
            'resource_id': {'$exists': True, '$ne': None},
            'start_date': {'$gte': self.min_date_import_threshold}
        }
        if billing_period:
            filters['bill/BillingPeriodStartDate'] = billing_period
        resource_ids = self.mongo_raw.aggregate([
            {'$match': filters},
            {'$group': {'_id': '$resource_id'}},
        ], allowDiskUse=True)
        return [x['_id'] for x in resource_ids]

    def get_raw_expenses_by_filters(self, filters):
        return self.mongo_raw.aggregate([
                {'$match': {
                    '$and': filters,
                }},
                {'$group': self._get_group_by_day_pipeline()},
                {'$replaceRoot': {'newRoot': {
                    '$mergeObjects': ["$root", "$$ROOT"]}
                }},
                {'$project': {"root": 0}}
            ], allowDiskUse=True)

    def _get_billing_period_filters(self, billing_period):
        start_date_filter = {'$gte': self.min_date_import_threshold}
        return {
            'bill/BillingPeriodStartDate': billing_period,
            'start_date': start_date_filter
        }

    @staticmethod
    def set_raw_chunk(expenses):
        chunk = defaultdict(list)
        for ex in expenses:
            resource_id = ex['resource_id']
            chunk[resource_id].append(ex)
        return chunk

    def compose_resource_id(self, expense):
        item_type = expense['lineItem/LineItemType']
        sp_id = expense.get('savingsPlan/SavingsPlanARN')
        ri_id = expense.get('reservation/ReservationARN')
        if item_type in IGNORE_EXPENSE_TYPES:
            return
        elif 'SavingsPlan' in item_type and sp_id:
            return self.short_resource_id(sp_id)
        elif ri_id:
            return self.short_resource_id(ri_id)
        parts = self.ITEM_TYPE_ID_FIELDS.get(item_type)
        if parts:
            resource_id = ' '.join([expense.get(k)
                                    for k in parts if k in expense])
            return resource_id
        else:
            return expense.get('lineItem/LineItemDescription')

    def _get_cloud_extras(self, info):
        res = defaultdict(dict)
        for k in ['os', 'preinstalled', 'payment_option', 'offering_type',
                  'purchase_term', 'applied_region', 'start', 'end', 'platform',
                  'instance_type', 'zone']:
            val = info.get(k)
            if val:
                res['meta'][k] = val
        return res

    def update_cloud_account_config(self):
        config = self.cloud_acc.get('config')
        if not config.get('cur_version'):
            cur_version = self.cloud_adapter.config.get('cur_version')
            if cur_version:
                config.pop('region_name', None)
                config.update({'cur_version': cur_version})
                self.rest_cl.cloud_account_update(
                    self.cloud_acc_id, {'config': config})

    def update_cloud_import_time(self, ts):
        super().update_cloud_import_time(ts)
        self.update_linked_accounts_import_source()

    def update_linked_accounts_import_source(self):
        linked_cloud_acc_ids = self.detected_cloud_accounts - {
            self.cloud_acc_id}
        for cloud_acc_id in linked_cloud_acc_ids:
            self.rest_cl.cloud_account_update(
                cloud_acc_id,
                {'last_import_source_id': self.cloud_acc_id,
                 'last_import_source_account_id': self.cloud_acc['account_id']})

    def create_traffic_processing_tasks(self):
        self._create_traffic_processing_tasks()

    def create_risp_processing_tasks(self):
        self._create_risp_processing_tasks()
