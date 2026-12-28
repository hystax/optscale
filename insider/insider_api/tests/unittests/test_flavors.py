import uuid
from unittest.mock import patch, MagicMock, PropertyMock
from datetime import datetime
import mongomock
import optscale_client.insider_client.client as insider_client
from insider.insider_api.tests.unittests.test_api_base import TestBase
from tools.optscale_time import utcnow_timestamp


def patch_azure_adapter(controller_path, flavors):
    """Replace the controller's Azure adapter with a mock knowing one
    region (West US) and the given flavors. Returns the mock."""
    azure = MagicMock()
    azure.location_map = {'westus': 'West US', 'uksouth': 'UK South'}
    azure.alias_location_map.return_value = {'US West': 'westus'}
    azure.get_flavors_info.return_value = flavors
    patch(controller_path + '.azure', new_callable=PropertyMock,
          return_value=azure).start()
    return azure


def insert_azure_prices(mongo_client, prices):
    """One completed discovery and one Consumption price per
    (flavor, region, product name) in `prices`."""
    now = utcnow_timestamp()
    mongo_client.insider.discoveries.insert_one({
        'cloud_type': 'azure_cnr', 'started_at': now - 200,
        'completed_at': now - 100})
    mongo_client.insider.azure_prices.insert_many([{
        'armSkuName': flavor, 'armRegionName': region,
        'productName': product, 'unitPrice': price, 'currencyCode': 'USD',
        'type': 'Consumption', 'serviceName': 'Virtual Machines',
        'meterId': 'meter-%s' % flavor, 'meterName': flavor,
        'last_seen': now - 150,
    } for flavor, region, product, price in prices])


class TestFlavorsApi(TestBase):
    def setUp(self):
        self.valid_params = {
            'cloud_type': 'aws_cnr',
            'resource_type': 'instance',
            'cpu': 2,
            'region': 'test',
            'mode': 'search_no_relevant',
            'family_specs': {'source_flavor_id': 't4.small'},
        }
        self.find_aws_flavor = patch(
            'insider.insider_api.controllers.flavor.'
            'FlavorController.find_aws_flavor',
            return_value=('eu-central-1', 't2.small', 'eu-central-1a', [])
        ).start()
        self.find_azure_flavor = patch(
            'insider.insider_api.controllers.flavor.'
            'FlavorController.find_azure_flavor',
            return_value=('eu-central-1', 't2.small', 'eu-central-1a', [])
        )
        self.find_azure_flavor.start()
        self.alibaba_rds_params = {
              "cloud_type": "alibaba_cnr",
              "cpu": 1,
              "family_specs": {
                  "zone_id": "",
                  "category": "",
                  "engine": "",
                  "engine_version": "",
                  "storage_type": "",
                  "source_flavor_id": "",
              },
              "region": "test",
              "resource_type": "rds_instance",
              "mode": "search_no_relevant",
        }
        self.find_alibaba_flavor = patch(
            'insider.insider_api.controllers.flavor.'
            'FlavorController.find_alibaba_flavor',
            return_value=('eu-central-1', 't2.small', 'eu-central-1a', [])
        ).start()
        self.find_alibaba_rds_flavor = patch(
            'insider.insider_api.controllers.flavor.'
            'FlavorController.find_alibaba_rds_flavor',
            return_value=('eu-central-1', 't2.small', 'eu-central-1a', [])
        ).start()
        super().setUp()

    def test_invalid_parameters(self):
        for k, v in self.valid_params.items():
            body = self.valid_params.copy()
            body[k] = None
            code, resp = self.client.find_flavor(**body)
            self.assertEqual(code, 400)
            self.verify_error_code(resp, 'OI0011')

        body = self.valid_params.copy()
        body['cpu'] = 'asd'
        code, resp = self.client.find_flavor(**body)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0008')

        body = self.valid_params.copy()
        body['mode'] = 'test'
        code, resp = self.client.find_flavor(**body)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0008')

        body = self.alibaba_rds_params.copy()
        body['family_specs']['invalid_param'] = 'ecs.t5-c1m1.xlarge'
        code, resp = self.client.find_flavor(**body)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0014')

        body['resource_type'] = 'instance'
        code, resp = self.client.find_flavor(**body)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0014')

        body = self.valid_params.copy()
        body['preinstalled'] = 3
        code, resp = self.client.find_flavor(**body)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0008')

        # preinstalled param can be used only for aws_cnr cloud
        body = self.valid_params.copy()
        body['cloud_type'] = 'azure_cnr'
        body['preinstalled'] = 'NA'
        code, resp = self.client.find_flavor(**body)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0016')

    def test_flavors_bad_secret(self):
        http_provider = insider_client.FetchMethodHttpProvider(
            self.fetch, rethrow=False, secret='123')
        client = insider_client.Client(http_provider=http_provider)
        code, resp = client.find_flavor(**self.valid_params)
        self.assertEqual(code, 403)
        self.verify_error_code(resp, 'OI0005')

    def test_flavors_no_secret(self):
        http_provider = insider_client.FetchMethodHttpProvider(
            self.fetch, rethrow=False)
        client = insider_client.Client(http_provider=http_provider)
        code, resp = client.find_flavor(**self.valid_params)
        self.assertEqual(code, 401)
        self.verify_error_code(resp, 'OI0007')

    def test_not_supported_cloud(self):
        self.valid_params['cloud_type'] = 'test'
        code, resp = self.client.find_flavor(**self.valid_params)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0010')

    def test_valid_params(self):
        code, _ = self.client.find_flavor(**self.valid_params)
        self.assertEqual(code, 200)

        self.valid_params['family_specs'] = {'source_flavor_id': 't4.small'}
        code, _ = self.client.find_flavor(**self.valid_params)
        self.assertEqual(code, 200)

        self.valid_params['relevant'] = True
        code, _ = self.client.find_flavor(**self.valid_params)
        self.assertEqual(code, 200)

        code, _ = self.client.find_flavor(**self.alibaba_rds_params)
        self.assertEqual(code, 200)

        self.alibaba_rds_params['family_specs'] = {
            'source_flavor_id': 'ecs.t5-c1m1.xlarge'}
        self.alibaba_rds_params['resource_type'] = 'instance'
        code, _ = self.client.find_flavor(**self.alibaba_rds_params)
        self.assertEqual(code, 200)

    def test_gcp(self):
        gcp = patch("insider.insider_api.controllers."
                    "flavor.FlavorController.gcp").start()
        gcp.get_instance_types_priced.return_value = {
            "e2-micro": {
                "cpu_cores": 2,
                "family": "e2",
                "price": 0.052426890000000004,
                "ram_gb": 1.0,
            },
            "e2-small": {
                "cpu_cores": 2,
                "family": "e2",
                "price": 0.05571888,
                "ram_gb": 2.0,
            },
            "e2-standard-16": {
                "cpu_cores": 16,
                "family": "e2",
                "price": 0.60376656,
                "ram_gb": 64.0,
            },
            "custom-2-26624-ext": {
                "cpu_cores": 2,
                "family": "n1",
                "price": 0.3,
                "ram_gb": 26.0,
            },
        }
        gcp.get_instance_types_priced.__name__ = "get_instance_types_priced"
        gcp_params = {
            "cloud_type": "gcp_cnr",
            "resource_type": "instance",
            "cpu": 2,
            "region": "test",
            "mode": "current",
            "family_specs": {"source_flavor_id": "e2-small"},
        }
        code, resp = self.client.find_flavor(**gcp_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {
                "cpu": 2,
                "flavor": "e2-small",
                "price": 0.05571888,
                "ram": 2.0,
            })
        conversion_rate = 0.5
        gcp_params = {
            "cloud_type": "gcp_cnr",
            "resource_type": "instance",
            "cloud_account_id": "test",
            "cpu": 16,
            "region": "test",
            "mode": "search_relevant",
            "family_specs": {"source_flavor_id": "e2-small"},
            "currency_conversion_rate": conversion_rate
        }
        code, resp = self.client.find_flavor(**gcp_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {
                "cpu": 16,
                "flavor": "e2-standard-16",
                "price": 0.60376656 * conversion_rate,
                "ram": 64.0,
            })

        gcp_params = {
            "cloud_type": "gcp_cnr",
            "resource_type": "instance",
            "region": "test",
            "mode": "current",
            "family_specs": {"source_flavor_id": "custom-2-26624-ext"},
        }
        code, resp = self.client.find_flavor(**gcp_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {
            "cpu": 2,
            "flavor": "custom-2-26624-ext",
            "price": 0.3,
            "ram": 26.0,
        })

    def test_gcp_local_ssd_metal(self):
        gcp = patch("insider.insider_api.controllers."
                    "flavor.FlavorController.gcp").start()
        gcp.get_instance_types_priced.return_value = {
            "c4-standard-192-lssd": {
                "cpu_cores": 192,
                "family": "c4",
                "price": 12.1,
                "ram_gb": 720.0,
            },
            "c4-standard-288-lssd-metal": {
                "cpu_cores": 288,
                "family": "c4",
                "price": 18.2,
                "ram_gb": 1080.0,
            },
        }
        gcp.get_instance_types_priced.__name__ = "get_instance_types_priced"
        gcp_params = {
            "cloud_type": "gcp_cnr",
            "resource_type": "instance",
            "region": "test",
            "mode": "current",
            "family_specs": {"source_flavor_id": "c4-standard-288-lssd-metal"},
        }
        code, resp = self.client.find_flavor(**gcp_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {
            "cpu": 288,
            "flavor": "c4-standard-288-lssd-metal",
            "price": 18.2,
            "ram": 1080.0,
        })

        gcp_params = {
            "cloud_type": "gcp_cnr",
            "resource_type": "instance",
            "cpu": 192,
            "region": "test",
            "mode": "search_relevant",
            "family_specs": {"source_flavor_id": "c4-standard-288-lssd-metal"},
        }
        code, resp = self.client.find_flavor(**gcp_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {
            "cpu": 192,
            "flavor": "c4-standard-192-lssd",
            "price": 12.1,
            "ram": 720.0,
        })

    def test_find_azure_flavor_currency(self):
        code, resp = self.client.find_flavor(
            currency=0, **self.valid_params)
        self.assertEqual(code, 400)

        code, resp = self.client.find_flavor(
            currency='BRL', **self.valid_params)

    def test_find_azure_flavor_region_filter(self):
        self.find_azure_flavor.stop()
        azure = patch_azure_adapter(
            'insider.insider_api.controllers.flavor.FlavorController',
            {'Standard_B1s': {'vcpus': 1, 'name': 'Standard_B1s',
                              'ram': 1024, 'family': 'standardBSFamily'}})
        insert_azure_prices(self.mongo_client, [
            ('Standard_B1s', 'westus', 'Virtual Machines BS Series', 0.1)])
        params = {
            'cloud_type': 'azure_cnr', 'resource_type': 'instance',
            'cpu': 1, 'region': 'West US', 'mode': 'current',
            'family_specs': {'source_flavor_id': 'Standard_B1s'},
        }
        code, resp = self.client.find_flavor(**params)
        self.assertEqual(code, 200)
        self.assertEqual(resp['flavor'], 'Standard_B1s')
        # the SKU listing is requested for the resolved region only
        azure.get_flavors_info.assert_called_once_with(location='westus')

        params['region'] = 'Nowhere'
        code, resp = self.client.find_flavor(**params)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0012')
        azure.get_flavors_info.assert_called_once()

    def test_cloud_account_id(self):
        params = self.valid_params.copy()
        params['cloud_account_id'] = '123'
        code, _ = self.client.find_flavor(**params)
        self.assertEqual(code, 200)

    def patch_nebius(self):
        platforms = {'s1': {'name': 'Intel Cascade Lake',
                            'core_fraction': {
                                '20': [{
                                    'cpu': [2, 4],
                                    'ram_per_core': [1, 2]
                                }],
                                '100': [{
                                    'cpu': [2, 4],
                                    'ram_per_core': [1, 2]
                                }]}},
                     's2': {'name': 'Intel Ice Lake',
                            'core_fraction': {
                                '20': [{
                                    'cpu': [2, 4],
                                    'ram_per_core': [1, 2]
                                }],
                                '100': [{
                                    'cpu': [2, 4],
                                    'ram_per_core': [1, 2]
                                }]}}
                     }
        patch(
            "insider.insider_api.controllers.flavor."
            "FlavorController.get_cloud_account",
            return_value={
                'type': 'nebius',
                'config': {'platforms': platforms}
            }).start()
        nebius = patch(
            "insider.insider_api.controllers.flavor."
            "FlavorController.nebius").start()
        nebius.get_prices.return_value = [
            {
                'id': '1',
                'name': 'Intel Cascade Lake. 100% vCPU',
                'pricingVersions': [{
                    'pricingExpressions': [{'rates': [{'unitPrice': 0.5}]}]
                }]
            },
            {
                'id': '2',
                'name': 'Intel Cascade Lake. 20% vCPU',
                'pricingVersions': [{
                    'pricingExpressions': [{'rates': [{'unitPrice': 1.1}]}]
                }]
            },
            {
                'id': '3',
                'name': 'Intel Cascade Lake. 20% vCPU - preemptible instances',
                'pricingVersions': [{
                    'pricingExpressions': [{'rates': [{'unitPrice': 0.001}]}]
                }]
            },
            {
                'id': '4',
                'name': 'Intel Ice Lake. 20% vCPU',
                'pricingVersions': [{
                    'pricingExpressions': [{'rates': [{'unitPrice': 11}]}]
                }]
            },
        ]
        nebius.get_prices.__name__ = "get_prices"

    def test_nebius(self):
        self.patch_nebius()
        nebius_params = {
            "cloud_type": "nebius",
            "resource_type": "instance",
            "cpu": 2,
            "region": "test_region",
            "mode": "current",
            "family_specs": {"source_flavor_id": "Intel Cascade Lake",
                             "ram": 4,
                             "cpu_fraction": 20},
        }
        code, resp = self.client.find_flavor(**nebius_params)
        self.assertEqual(code, 200)
        self.assertDictEqual(resp, {
                "cpu": 2,
                "flavor": "Intel Cascade Lake",
                "price": 2.2,  # 2 cores * price
                "ram": 4,
            })

        # not supported cpu
        nebius_params = {
            "cloud_type": "nebius",
            "resource_type": "instance",
            "cpu": 1,
            "region": "test",
            "mode": "current",
            "family_specs": {"source_flavor_id": "Intel Cascade Lake",
                             "ram": 4,
                             "cpu_fraction": 20},
        }
        code, resp = self.client.find_flavor(**nebius_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {})

        # not supported source_flavor_id
        nebius_params = {
            "cloud_type": "nebius",
            "resource_type": "instance",
            "cpu": 2,
            "region": "test",
            "mode": "current",
            "family_specs": {"source_flavor_id": "Intel",
                             "ram": 4,
                             "cpu_fraction": 20},
        }
        code, resp = self.client.find_flavor(**nebius_params)
        self.assertEqual(code, 200)
        self.assertEqual(resp, {})

    def test_nebius_optional_region(self):
        self.patch_nebius()
        nebius_params = {
            "cloud_type": "nebius",
            "resource_type": "instance",
            "cpu": 2,
            "region": None,
            "mode": "current",
            "family_specs": {"source_flavor_id": "Intel Cascade Lake",
                             "ram": 4,
                             "cpu_fraction": 20},
        }
        code, _ = self.client.find_flavor(**nebius_params)
        self.assertEqual(code, 200)
