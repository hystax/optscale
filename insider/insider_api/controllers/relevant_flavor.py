import concurrent.futures
import logging
import re

import etcd
from botocore.exceptions import ClientError as AwsClientError
from collections import defaultdict
from grpc._channel import _InactiveRpcError
from pymongo import MongoClient
from tools.optscale_exceptions.common_exc import (
    NotFoundException, WrongArgumentsException)
from tools.cloud_adapter.clouds.alibaba import Alibaba
from tools.cloud_adapter.exceptions import AuthorizationException
from tools.cloud_adapter.clouds.azure import Azure
from tools.cloud_adapter.clouds.aws import Aws
from tools.cloud_adapter.clouds.gcp import Gcp
from tools.cloud_adapter.clouds.nebius import Nebius, PLATFORMS
from insider.insider_api.exceptions import Err
from insider.insider_api.controllers.flavor import FlavorController
from insider.insider_api.controllers.base import (BaseAsyncControllerWrapper,
                                                  CachedThreadPoolExecutor)
from insider.insider_api.utils import handle_credentials_error

LOG = logging.getLogger(__name__)


def extract_substring_between(string, sub_1, sub_2):
    substring = string[(string.index(sub_1) + len(sub_1)):]
    return substring[:substring.index(sub_2)]


class BaseProvider:
    def __init__(self, config_cl):
        self._config_cl = config_cl
        self._mongo_client = None
        self._cloud_adapter = None

    @property
    def mongo_client(self):
        if not self._mongo_client:
            mongo_params = self._config_cl.mongo_params()
            self._mongo_client = MongoClient(mongo_params[0])
        return self._mongo_client

    @property
    def cloud_adapter(self):
        raise NotImplementedError()

    def get_relevant_flavors(self, **kwargs):
        raise NotImplementedError()

    def _extract_cpu(self, flavor):
        raise NotImplementedError()

    def _extract_memory(self, flavor):
        raise NotImplementedError()

    @staticmethod
    def _extract_credentials_error_message(exc):
        raise NotImplementedError()

    def _check_flavor(self, flavor, **kwargs):
        cpu = self._extract_cpu(flavor)
        min_cpu = kwargs.get('min_cpu')
        if min_cpu and min_cpu > cpu:
            return False
        max_cpu = kwargs.get('max_cpu')
        if max_cpu and max_cpu < cpu:
            return False
        ram = self._extract_memory(flavor)
        min_ram = kwargs.get('min_ram')
        if min_ram and min_ram > ram:
            return False
        max_ram = kwargs.get('max_ram')
        if max_ram and max_ram < ram:
            return False
        return True


class AlibabaProvider(BaseProvider):

    @property
    def cloud_adapter(self):
        if self._cloud_adapter is None:
            try:
                config = self._config_cl.read_branch(
                    '/service_credentials/alibaba')
            except etcd.EtcdKeyNotFound:
                raise WrongArgumentsException(Err.OI0023, ['alibaba'])
            self._cloud_adapter = Alibaba(config)
        return self._cloud_adapter

    def _extract_cpu(self, flavor):
        return flavor['CpuCoreCount']

    def _extract_memory(self, flavor):
        return flavor['MemorySize']

    def _format_flavor(self, obj, **kwargs):
        return {
            'cpu': self._extract_cpu(obj),
            'memory': self._extract_memory(obj),
            'instance_family': obj['InstanceTypeFamily'],
            'name': obj['InstanceTypeId'],
            'location': kwargs['region'],
            'currency': kwargs.get('currency')
        }

    def get_all_flavors(self, region):
        return self.cloud_adapter.get_all_flavors(region)

    def get_available_flavors(self, region):
        return self.cloud_adapter.get_available_flavors(region)

    def get_alibaba_prices(self, flavor_ids, region):
        return self.cloud_adapter.get_flavor_prices(flavor_ids, region,
                                                    price_only=False)

    def get_regions(self, global_region):
        regions = self.cloud_adapter.get_regions_coordinates()
        return {k: v for k, v in regions.items()
                if k.split('-')[0] == global_region}

    def get_region_flavors(self, regions, **kwargs):
        """
        Retrieve and format flavor information for each region.

        Parameters:
            regions (iterable): An iterable of region identifiers.
            preferred_currency (str): The currency to use in formatting.
            kwargs: Additional parameters passed to helper functions.

        Returns:
            A defaultdict mapping each region to a dict of flavor_name: flavor_info.
        """
        currency = kwargs.get('preferred_currency', 'USD')
        result = defaultdict(lambda: defaultdict(dict))
        region_flavors_map = defaultdict(lambda: defaultdict(dict))
        available_flavors_map = defaultdict(list)
        with CachedThreadPoolExecutor(self.mongo_client) as executor:
            futures_map = defaultdict(tuple)
            for region in regions:
                future = executor.submit(self.get_available_flavors, region)
                futures_map[future] = (region, 'available')
                future = executor.submit(self.get_all_flavors, region)
                futures_map[future] = (region, 'all')

            for future in concurrent.futures.as_completed(futures_map):
                region, func_name = futures_map[future]
                try:
                    res = future.result()
                except Exception as e:
                    LOG.warning('Error getting flavors for region %s: %s',
                                region, str(e))
                    continue
                if not res:
                    continue
                if func_name == 'available':
                    available_flavors_map[region].extend(res)
                else:
                    for name, info in res.items():
                        if name not in region_flavors_map[region] and self._check_flavor(
                                info, **kwargs):
                            region_flavors_map[region][name] = self._format_flavor(
                                info, region=region, currency=currency)

            for region, flavors_list in available_flavors_map.items():
                for flavor_name in flavors_list:
                    if flavor_name in region_flavors_map[region]:
                        result[region][flavor_name] = region_flavors_map[region][
                            flavor_name]
        return result

    def set_flavors_prices(self, region_flavors_map, **kwargs):
        currency_conversion_rate = kwargs.get('currency_conversion_rate')
        with CachedThreadPoolExecutor(self.mongo_client) as executor:
            future_region_map = defaultdict(tuple)
            for region, flavors in region_flavors_map.items():
                if not flavors:
                    continue
                future = executor.submit(
                    self.get_alibaba_prices, list(flavors), region)
                future_region_map[future] = region

            for future in concurrent.futures.as_completed(future_region_map):
                region = future_region_map[future]
                try:
                    res = future.result()
                except Exception as e:
                    LOG.warning('Error getting flavors for region %s: %s',
                                region, str(e))
                if not res:
                    continue
                for name, data in res.items():
                    price = data['CostAfterDiscount']
                    if currency_conversion_rate:
                        price = price * currency_conversion_rate
                    else:
                        region_flavors_map[region][name].update(
                            {'currency': data['Currency']})
                    region_flavors_map[region][name].update(
                        {'cost': price})
        return region_flavors_map

    def get_relevant_flavors(self, **kwargs):
        regions_map = self.get_regions(kwargs['region'])
        region_flavors_map = self.get_region_flavors(regions_map, **kwargs)
        region_flavors_map = self.set_flavors_prices(
            region_flavors_map, **kwargs)
        return [info for data in region_flavors_map.values()
                for region, info in data.items()]


class AzureProvider(BaseProvider):
    region_map = {
        'ap': ['Australia', 'India', 'Asia', 'Japan', 'Korea'],
        'eu': ['France', 'Germany', 'Europe', 'Norway', 'Poland', 'Sweden',
               'Switzerland'],
        'ca': ['Canada'], 'sa': ['Brazil'], 'us': ['US'], 'af': ['Africa'],
        'me': ['Qatar', 'UAE', 'UK']
    }

    @property
    def cloud_adapter(self):
        if self._cloud_adapter is None:
            try:
                config = self._config_cl.read_branch(
                    '/service_credentials/azure')
            except etcd.EtcdKeyNotFound:
                raise WrongArgumentsException(Err.OI0023, ['azure'])
            self._cloud_adapter = Azure(config)
        return self._cloud_adapter

    @staticmethod
    def _extract_credentials_error_message(exc):
        s = str(exc)
        try:
            return extract_substring_between(s, ': ', '.')
        except Exception:
            return s

    def _format_flavor(self, obj):
        return {
            'cpu': self._extract_cpu(obj),
            'memory': self._extract_memory(obj),
            'instance_family': obj['productName'],
            'name': obj.get('name'),
            'location': obj['location'],
            'cost': obj.get('unitPrice', 0),
            'currency': obj.get('currencyCode')
        }

    def _extract_cpu(self, flavor):
        return flavor['vcpus']

    def _extract_memory(self, flavor):
        return flavor['ram'] / 1024

    def get_azure_flavors(self, location=None):
        return self.cloud_adapter.get_flavors_info(location=location)

    @handle_credentials_error(AuthorizationException)
    def get_relevant_flavors(self, **kwargs):
        regions = self.get_regions(kwargs['region'])
        # one SKU listing per region: the unfiltered listing covers every
        # region of the subscription and is too big to parse comfortably
        with CachedThreadPoolExecutor(self.mongo_client) as executor:
            flavors_futures = [executor.submit(self.get_azure_flavors, region)
                               for region in regions]
        flavors_info = {}
        for future in flavors_futures:
            flavors_info.update(future.result())
        flavors = {}
        for k, v in flavors_info.items():
            if self._check_flavor(v, **kwargs):
                flavors[k] = v
        discoveries = self.mongo_client.insider.discoveries.find(
            {'cloud_type': 'azure_cnr'}
        ).sort(
            [('completed_at', -1)]).limit(1)
        try:
            last_discovery = next(discoveries)
        except StopIteration:
            raise NotFoundException(Err.OI0009, ['azure_cnr'])
        currency = kwargs.get('preferred_currency')
        currencies = self.get_discovered_currencies(
            last_discovery['started_at'])
        if currency not in currencies:
            currency = 'USD'
        pricing = self.mongo_client.insider.azure_prices.aggregate([
            {
                '$match': {
                    '$and': [
                        {'type': 'Consumption'},
                        {'serviceName': 'Virtual Machines'},
                        {'last_seen': {'$gte': last_discovery['started_at']}},
                        {'armSkuName': {'$in': list(flavors.keys())}},
                        {'armRegionName': {'$in': regions}},
                        {'productName': {'$regex': '.*(?<!Windows)$'}},
                        {'meterName': {'$regex': '.*(?<!Spot)$'}},
                        {'meterName': {'$regex': '.*(?<!Low Priority)$'}},
                        {'currencyCode': currency}
                    ]
                }
            }
        ])
        result = []
        for p in pricing:
            p.update(flavors.get(p['armSkuName'], {}))
            result.append(self._format_flavor(p))
        return result

    def get_discovered_currencies(self, last_seen):
        return self.mongo_client.insider.azure_prices.distinct(
            'currencyCode', {'last_seen': {'$gte': last_seen}})

    def get_regions(self, global_region):
        locations = self.region_map.get(global_region, [])
        regions = []
        for k, v in self.cloud_adapter.location_map.items():
            if any(filter(lambda x: x in v, locations)):
                regions.append(k)
        return regions


class AwsProvider(BaseProvider):
    @property
    def cloud_adapter(self):
        if self._cloud_adapter is None:
            try:
                config = self._config_cl.read_branch(
                    '/service_credentials/aws')
            except etcd.EtcdKeyNotFound:
                raise WrongArgumentsException(Err.OI0023, ['aws'])
            self._cloud_adapter = Aws(config)
        return self._cloud_adapter

    def _extract_cpu(self, flavor):
        return int(flavor['vcpu'])

    def _extract_memory(self, flavor):
        return float(flavor['memory'].split(' GiB')[0])

    @staticmethod
    def _extract_credentials_error_message(exc):
        try:
            message = exc.response['Error']['Message']
        except Exception:
            message = str(exc)
        return message

    def _format_flavor(self, obj, **kwargs):
        price_obj = obj['price']
        currency = kwargs.get('preferred_currency')
        price = price_obj.get(currency, 0)
        for k, v in price_obj.items():
            currency = k
            price = v
        return {
            'cpu': self._extract_cpu(obj),
            'memory': self._extract_memory(obj),
            'instance_family': obj['instanceFamily'],
            'name': obj['instanceType'],
            'location': obj['location'],
            'cost': price,
            'currency': currency
        }

    def get_aws_prices(self, body):
        return self.cloud_adapter.get_prices(body)

    @handle_credentials_error(AwsClientError)
    def get_relevant_flavors(self, **kwargs):
        regions = self.get_regions(kwargs['region'])
        result = []
        with CachedThreadPoolExecutor(self.mongo_client) as executor:
            futures = []
            for region in regions:
                body = {
                    'preInstalledSw': 'NA',
                    'tenancy': 'Shared',
                    'capacitystatus': 'Used',
                    'regionCode': region,
                    'operatingSystem': 'Linux',
                }
                futures.append(executor.submit(self.get_aws_prices, body))
            for f in futures:
                res = f.result()
                if not res:
                    continue
                for r in res:
                    if self._check_flavor(r, **kwargs):
                        result.append(self._format_flavor(r, **kwargs))
        return result

    def get_regions(self, global_region):
        regions = self.cloud_adapter.list_regions()
        return list(filter(lambda x: x.split('-')[0] == global_region, regions))


class GcpProvider(BaseProvider):
    REGION_CODES = {
        'ap': ['asia', 'australia'],
        'eu': ['europe'],
        'ca': ['northamerica'],
        'sa': ['southamerica'],
        'af': ['africa']
    }

    def get_regions(self, global_region):
        prefixes = [global_region]
        region_codes = self.REGION_CODES.get(global_region)
        if region_codes:
            prefixes.extend(region_codes)
        return list(filter(
            lambda x: x.split('-')[0] in prefixes, self.cloud_adapter.regions))

    def _extract_cpu(self, flavor):
        return float(flavor['cpu_cores'])

    def _extract_memory(self, flavor):
        return float(flavor['ram_gb'])

    @property
    def cloud_adapter(self):
        if self._cloud_adapter is None:
            try:
                config = self._config_cl.read_branch(
                    '/service_credentials/gcp')
            except etcd.EtcdKeyNotFound:
                raise WrongArgumentsException(Err.OI0023, ['gcp'])
            self._cloud_adapter = Gcp(config)
        return self._cloud_adapter

    def _format_flavor(self, obj, **kwargs):
        cost = obj['price']
        currency_conversion_rate = kwargs.get('currency_conversion_rate')
        if currency_conversion_rate:
            cost = cost * currency_conversion_rate
        family = obj['family_description'] or obj['family']
        return {
            'cpu': self._extract_cpu(obj),
            'memory': self._extract_memory(obj),
            'instance_family': family,
            'name': kwargs['name'],
            'location': obj['region'],
            'cost': cost,
            'currency': kwargs['currency']
        }

    def get_gcp_prices(self, region, use_usd_price):
        return self.cloud_adapter.get_instance_types_priced(
            region, use_usd_price=use_usd_price)

    def get_relevant_flavors(self, **kwargs):
        result = []
        regions = self.get_regions(kwargs['region'])
        currency = kwargs.get('preferred_currency') or 'USD'
        currency_conversion_rate = kwargs.get('currency_conversion_rate')
        if not currency_conversion_rate:
            currency = 'USD'
        with CachedThreadPoolExecutor(self.mongo_client) as executor:
            futures = []
            for region in regions:
                futures.append(executor.submit(
                    self.get_gcp_prices, region, use_usd_price=True))
            for f in futures:
                res = f.result()
                if not res:
                    continue
                for name, flavor in res.items():
                    if self._check_flavor(flavor, **kwargs):
                        result.append(self._format_flavor(
                            flavor, name=name, currency=currency,
                            currency_conversion_rate=currency_conversion_rate))
        return result


class NebiusProvider(BaseProvider):
    region_map = {'me': 'Israel'}

    @property
    def cloud_adapter(self):
        if self._cloud_adapter is None:
            try:
                config = self._config_cl.read_branch(
                    '/service_credentials/nebius')
            except etcd.EtcdKeyNotFound:
                raise WrongArgumentsException(Err.OI0023, ['nebius'])
            self._cloud_adapter = Nebius(config)
        return self._cloud_adapter

    @staticmethod
    def _extract_credentials_error_message(exc):
        try:
            s = exc.args[0].details
            return extract_substring_between(s, 'details = "', '"')
        except Exception:
            return str(exc)

    def _extract_cpu(self, flavor):
        return flavor['cpu']

    def _extract_memory(self, flavor):
        return flavor['memory']

    @handle_credentials_error(_InactiveRpcError)
    def get_relevant_flavors(self, **kwargs):
        def _get_sku_price_by_pattern(sku_pattern):
            sku_regex = re.compile(sku_pattern)
            res = [sku for sku in skus if re.search(sku_regex, sku['name'])]
            if not res:
                return 0, None
            price_rate = res[0]['pricingVersions'][-1][
                'pricingExpressions'][0]['rates'][0]
            return float(price_rate['unitPrice']), price_rate['currency']

        region = self.region_map.get(kwargs['region'])
        if not region:
            return []
        currency = kwargs.get('preferred_currency')
        try:
            skus = self.cloud_adapter.get_prices(currency=currency)
        except _InactiveRpcError:
            skus = self.cloud_adapter.get_prices(currency='USD')
        result = []
        for family, platform in PLATFORMS.items():
            if not platform.get('core_fraction'):
                continue
            supported_fractions = [100]
            for fraction in supported_fractions:
                price_per_cpu, currency = _get_sku_price_by_pattern(
                    '^{0}. {1}% vCPU$'.format(platform.get('name'), fraction))
                price_per_ram, _ = _get_sku_price_by_pattern(
                    '^{0}. RAM$'.format(platform.get('name')))
                core_fraction = platform['core_fraction'][fraction]
                base_flavor_info = {
                    'name': platform.get('name'),
                    'instance_family': family,
                    'location': region
                }
                for cf in core_fraction:
                    cpus = cf['cpu']
                    ram_per_core = cf['ram_per_core']
                    for cpu in cpus:
                        for r in ram_per_core:
                            ram = cpu * r
                            flavor = {'cpu': cpu, 'memory': ram}
                            if not self._check_flavor(flavor, **kwargs):
                                continue
                            flavor.update({
                                'cost': round(
                                    cpu * price_per_cpu + ram * price_per_ram,
                                    4),
                                'currency': currency,
                                **base_flavor_info
                            })
                            result.append(flavor)
        return result


class RelevantFlavorProvider:
    __modules__ = {
        'alibaba_cnr': AlibabaProvider,
        'azure_cnr': AzureProvider,
        'aws_cnr': AwsProvider,
        'gcp_cnr': GcpProvider,
        'nebius': NebiusProvider
    }

    @staticmethod
    def get_provider(cloud_type):
        provider = RelevantFlavorProvider.__modules__.get(cloud_type)
        if not provider:
            raise WrongArgumentsException(Err.OI0010, [cloud_type])
        return provider


class RelevantFlavorController(FlavorController):
    def get(self, cloud_type, **kwargs):
        provider = RelevantFlavorProvider.get_provider(cloud_type)
        return provider(self._config).get_relevant_flavors(**kwargs)


class RelevantFlavorAsyncController(BaseAsyncControllerWrapper):
    def _get_controller_class(self):
        return RelevantFlavorController
