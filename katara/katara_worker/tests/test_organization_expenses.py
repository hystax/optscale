import unittest
from unittest.mock import Mock, patch

from katara.katara_worker.reports_generators.exceptions import (
    NoCloudAccountsError)
from katara.katara_worker.reports_generators.organization_expenses import (
    OrganizationExpenses)


class TestOrganizationExpenses(unittest.TestCase):
    def setUp(self):
        self.rest_cl = patch(
            'katara.katara_worker.reports_generators.base.RestClient'
        ).start().return_value
        self.rest_cl.organization_get.return_value = (200, {
            'name': 'org',
            'pool_id': 'pool-id',
            'currency': 'USD',
        })
        self.rest_cl.pool_get.return_value = (200, {
            'id': 'pool-id',
            'name': 'pool',
            'limit': 100,
            'children': [],
        })
        self.rest_cl.cloud_account_list.return_value = (200, {
            'cloud_accounts': [{'details': {'cost': 10, 'forecast': 20}}],
        })
        self.rest_cl.clean_expenses_get.return_value = (200, {
            'clean_expenses': [{'cost': 10}],
            'total_cost': 10,
        })
        self.generator = OrganizationExpenses(
            'org-id', {'user_email': 'user@example.com'}, Mock())

    def tearDown(self):
        patch.stopall()

    def test_report_is_generated_with_cloud_accounts(self):
        report = self.generator.generate()

        texts = report['template_params']['texts']
        self.assertEqual(texts['organization']['total_cost'], 10)

    def test_no_cloud_accounts_raises_before_expenses_request(self):
        self.rest_cl.cloud_account_list.return_value = (
            200, {'cloud_accounts': []})

        with self.assertRaises(NoCloudAccountsError):
            self.generator.generate()

        self.rest_cl.clean_expenses_get.assert_not_called()


if __name__ == '__main__':
    unittest.main()
