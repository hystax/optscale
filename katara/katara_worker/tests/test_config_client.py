import unittest
from unittest.mock import patch

import etcd

from optscale_client.config_client.client import (
    Client as ConfigClient, KATARA_TASK_TIMEOUT)


class TestKataraWorkerTaskTimeout(unittest.TestCase):
    def setUp(self):
        self.read_branch = patch.object(ConfigClient, 'read_branch').start()
        self.config_cl = ConfigClient()

    def tearDown(self):
        patch.stopall()

    def test_configured_value_is_returned(self):
        self.read_branch.return_value = {'task_timeout': '7200'}

        task_timeout = self.config_cl.katara_worker_task_timeout()

        self.assertEqual(task_timeout, 7200)

    def test_missing_branch_returns_default(self):
        self.read_branch.side_effect = etcd.EtcdKeyNotFound()

        task_timeout = self.config_cl.katara_worker_task_timeout()

        self.assertEqual(task_timeout, KATARA_TASK_TIMEOUT)

    def test_missing_key_returns_default(self):
        self.read_branch.return_value = {}

        task_timeout = self.config_cl.katara_worker_task_timeout()

        self.assertEqual(task_timeout, KATARA_TASK_TIMEOUT)

    def test_invalid_value_returns_default(self):
        self.read_branch.return_value = {'task_timeout': 'six hours'}

        task_timeout = self.config_cl.katara_worker_task_timeout()

        self.assertEqual(task_timeout, KATARA_TASK_TIMEOUT)

    def test_not_positive_value_returns_default(self):
        for value in ('0', '-1'):
            with self.subTest(value=value):
                self.read_branch.return_value = {'task_timeout': value}

                task_timeout = self.config_cl.katara_worker_task_timeout()

                self.assertEqual(task_timeout, KATARA_TASK_TIMEOUT)


if __name__ == '__main__':
    unittest.main()
