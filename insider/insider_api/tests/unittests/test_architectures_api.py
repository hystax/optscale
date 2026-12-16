from unittest.mock import patch, MagicMock, PropertyMock
from insider.insider_api.tests.unittests.test_api_base import TestBase


class TestArchitecturesApi(TestBase):
    def test_invalid_cloud_type(self):
        code, resp = self.client.get_architecture('invalid_cloud_type', 'test')
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0010')

    def test_missing_param(self):
        code, resp = self.client.get_architecture('aws_cnr', None)
        self.assertEqual(code, 400)
        self.verify_error_code(resp, 'OI0011')

    def test_missing_region(self):
        for cloud_type in ['aws_cnr', 'alibaba_cnr']:
            code, resp = self.client.get_architecture(cloud_type, True)
            self.assertEqual(code, 400)
            self.verify_error_code(resp, 'OI0024')

        patch(
            'insider.insider_api.controllers.architecture.'
            'ArchitectureController.get_azure_architectures',
            return_value=[]
        ).start()
        code, resp = self.client.get_architecture('azure_cnr', True)
        self.assertEqual(code, 200)

    def test_get_aws_architecture(self):
        patch(
            'insider.insider_api.controllers.architecture.'
            'ArchitectureController._get_aws_flavors',
            return_value=[{
                'InstanceType': 'test_flavor',
                'ProcessorInfo': {
                    'SupportedArchitectures': ['test_architecture']
                },
            }]
        ).start()
        for f, a in {
            'test_flavor': 'test_architecture',
            'unknown_flavor': 'Unknown'
        }.items():
            code, resp = self.client.get_architecture(
                'aws_cnr', f, region='t')
            self.assertEqual(code, 200)
            self.assertEqual(resp, {
                'architecture': a,
                'cloud_type': 'aws_cnr',
                'flavor': f,
                'region': 't'
            })

    def test_get_azure_architecture(self):
        patch(
            'insider.insider_api.controllers.architecture.'
            'ArchitectureController._get_azure_location',
            return_value='t'
        ).start()
        patch(
            'insider.insider_api.controllers.architecture.'
            'ArchitectureController._get_azure_flavors',
            return_value={
                'test_flavor': {
                    'name': 'test_flavor',
                    'architecture': 'test_architecture',
                }
            }
        ).start()
        for f, a in {
            'test_flavor': 'test_architecture',
            'unknown_flavor': 'Unknown'
        }.items():
            code, resp = self.client.get_architecture(
                'azure_cnr', f, region='t')
            self.assertEqual(code, 200)
            self.assertEqual(resp, {
                'architecture': a,
                'cloud_type': 'azure_cnr',
                'flavor': f,
                'region': 't'
            })

    def test_get_azure_architecture_region_filter(self):
        azure = MagicMock()
        azure.location_map = {'westus': 'West US', 'uksouth': 'UK South'}
        azure.alias_location_map.return_value = {'US West': 'westus'}
        azure.get_flavors_info.return_value = {
            'flavor_a': {'name': 'flavor_a', 'architecture': 'x64'},
        }
        patch('insider.insider_api.controllers.architecture.'
              'ArchitectureController.azure', new_callable=PropertyMock,
              return_value=azure).start()
        # display name, ARM name and alias all resolve to the ARM name,
        # so the SKU listing is requested for that region only
        for region in ['West US', 'westus', 'US West']:
            azure.get_flavors_info.reset_mock()
            code, resp = self.client.get_architecture(
                'azure_cnr', 'flavor_%s' % region, region=region)
            self.assertEqual(code, 200)
            self.assertEqual(resp['architecture'], 'Unknown')
            azure.get_flavors_info.assert_called_once_with(
                architecture=True, location='westus')
        # region is optional for azure: no region, no filter
        self.mongo_client.insider.architectures.delete_many({})
        azure.get_flavors_info.reset_mock()
        code, resp = self.client.get_architecture('azure_cnr', 'flavor_a')
        self.assertEqual(code, 200)
        self.assertEqual(resp['architecture'], 'x86_64')
        azure.get_flavors_info.assert_called_once_with(
            architecture=True, location=None)

    def test_get_alibaba_architecture(self):
        patch(
            'insider.insider_api.controllers.architecture.'
            'ArchitectureController._get_alibaba_flavors',
            return_value={
                'test_flavor': {
                    'CpuArchitecture': 'test_architecture',
                }
            }
        ).start()
        for f, a in {
            'test_flavor': 'test_architecture',
            'unknown_flavor': 'Unknown'
        }.items():
            code, resp = self.client.get_architecture(
                'alibaba_cnr', f, region='t')
            self.assertEqual(code, 200)
            self.assertEqual(resp, {
                'architecture': a,
                'cloud_type': 'alibaba_cnr',
                'flavor': f,
                'region': 't'
            })

    def test_get_cached(self):
        request_mock = patch(
            'insider.insider_api.controllers.architecture.'
            'ArchitectureController._get_aws_flavors',
            return_value=[{
                'InstanceType': 'test_flavor',
                'ProcessorInfo': {
                    'SupportedArchitectures': ['test_architecture']
                },
            }]
        ).start()

        code, resp = self.client.get_architecture(
            'aws_cnr', 'not_exists', region='t')
        self.assertEqual(code, 200)
        self.assertEqual(resp['architecture'], 'Unknown')
        request_mock.assert_called_once_with('t')
        request_mock.reset_mock()

        code, resp = self.client.get_architecture(
            'aws_cnr', 'test_flavor', region='t', cloud_account_id='123')
        self.assertEqual(code, 200)
        self.assertEqual(resp['architecture'], 'test_architecture')
        request_mock.assert_not_called()
