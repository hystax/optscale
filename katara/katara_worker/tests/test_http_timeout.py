import unittest
from unittest.mock import Mock, patch

import requests

from katara.katara_worker.consts import HTTP_TIMEOUT, REPORT_HTTP_TIMEOUT
from katara.katara_worker.main import Worker
from katara.katara_worker.reports_generators.base import (
    Base as ReportGenerator)
from katara.katara_worker.tasks import Base as TaskBase
from optscale_client.auth_client.client_v2 import Client as AuthClient
from optscale_client.katara_client.client import Client as KataraClient


class SessionRequestTestCase(unittest.TestCase):
    def setUp(self):
        self.request = patch('requests.Session.request').start()
        self.request.return_value = Mock(
            spec=requests.Response,
            status_code=200,
            headers={'Content-Type': 'application/json'},
            content=b'{}',
        )

    def tearDown(self):
        patch.stopall()


class TestClientsSendTimeout(SessionRequestTestCase):
    def test_katara_client_sends_timeout(self):
        client = KataraClient(url='http://katara', timeout=(1, 2))

        client.get('tasks')

        self.assertEqual(self.request.call_args.kwargs['timeout'], (1, 2))

    def test_auth_client_sends_timeout(self):
        client = AuthClient(url='http://auth', timeout=(1, 2))

        client.get('users')

        self.assertEqual(self.request.call_args.kwargs['timeout'], (1, 2))

    def test_katara_client_keeps_no_timeout_by_default(self):
        client = KataraClient(url='http://katara')

        client.get('tasks')

        self.assertIsNone(self.request.call_args.kwargs['timeout'])

    def test_auth_client_keeps_no_timeout_by_default(self):
        client = AuthClient(url='http://auth')

        client.get('users')

        self.assertIsNone(self.request.call_args.kwargs['timeout'])


class TestReadTimeoutIsNotRetriedByClient(unittest.TestCase):
    def setUp(self):
        patch('retrying.time.sleep').start()
        self.request = patch('requests.Session.request',
                             side_effect=requests.ReadTimeout()).start()

    def tearDown(self):
        patch.stopall()

    def test_read_timeout_reaches_caller_after_one_call(self):
        client = KataraClient(url='http://katara', timeout=HTTP_TIMEOUT)

        with self.assertRaises(requests.ReadTimeout):
            client.get('tasks')

        self.assertEqual(self.request.call_count, 1)


class TestWorkerClientsUseHttpTimeout(SessionRequestTestCase):
    def setUp(self):
        super().setUp()
        config_cl = Mock(**{
            'restapi_url.return_value': 'http://restapi',
            'auth_url.return_value': 'http://auth',
            'katara_url.return_value': 'http://katara',
            'cluster_secret.return_value': 'secret',
        })
        self.task = TaskBase(body={}, message=Mock(),
                             config_cl=config_cl,
                             on_continue_cb=Mock(),
                             on_complete_cb=Mock())
        self.generator = ReportGenerator('org-id', {}, config_cl)
        self.worker = Worker(Mock(), config_cl)

    def test_task_rest_client_uses_http_timeout(self):
        self.task.rest_cl.get('organizations')

        timeout = self.request.call_args.kwargs['timeout']
        self.assertEqual(timeout, HTTP_TIMEOUT)

    def test_task_auth_client_uses_http_timeout(self):
        self.task.auth_cl.get('users')

        timeout = self.request.call_args.kwargs['timeout']
        self.assertEqual(timeout, HTTP_TIMEOUT)

    def test_task_katara_client_uses_http_timeout(self):
        self.task.katara_cl.get('tasks')

        timeout = self.request.call_args.kwargs['timeout']
        self.assertEqual(timeout, HTTP_TIMEOUT)

    def test_report_generator_rest_client_uses_report_http_timeout(self):
        self.generator.rest_cl.get('organizations')

        timeout = self.request.call_args.kwargs['timeout']
        self.assertEqual(timeout, REPORT_HTTP_TIMEOUT)

    def test_report_generator_auth_client_uses_http_timeout(self):
        self.generator.auth_cl.get('users')

        timeout = self.request.call_args.kwargs['timeout']
        self.assertEqual(timeout, HTTP_TIMEOUT)

    def test_worker_katara_client_uses_http_timeout(self):
        self.worker.katara_cl.get('tasks')

        timeout = self.request.call_args.kwargs['timeout']
        self.assertEqual(timeout, HTTP_TIMEOUT)


if __name__ == '__main__':
    unittest.main()
