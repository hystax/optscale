import json
import unittest
from unittest.mock import Mock, patch

import requests

from katara.katara_worker.consts import TaskState
from katara.katara_worker.reports_generators.exceptions import (
    NoCloudAccountsError)
from katara.katara_worker.tasks import (
    CheckTimeoutThreshold, GenerateReportData, GetScopes,
    KataraTaskTimeoutError, PutToHerald)

NOW = 1_000_000
TASK_TIMEOUT = 7200


class TestCheckTimeoutThreshold(unittest.TestCase):
    def setUp(self):
        patch('katara.katara_worker.tasks.utcnow_timestamp',
              return_value=NOW).start()
        patch('katara.katara_worker.tasks.SetFailed').start()
        self.on_continue_cb = Mock()
        self.task = CheckTimeoutThreshold(
            body={'task_id': 'task-id', 'last_update': NOW,
                  'tries_count': 0},
            message=Mock(),
            config_cl=Mock(),
            on_continue_cb=self.on_continue_cb,
            on_complete_cb=Mock(),
            task_timeout=TASK_TIMEOUT,
        )

    def tearDown(self):
        patch.stopall()

    def test_task_within_threshold_continues(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT

        self.task.run()

        self.on_continue_cb.assert_called_once_with(
            {'task_id': 'task-id', 'last_update': NOW, 'tries_count': 0})

    def test_task_over_threshold_raises_with_message(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT - 1

        with self.assertRaises(KataraTaskTimeoutError) as raised:
            self.task.run()

        self.assertEqual(str(raised.exception),
                         '7201 s since the previous step, limit 7200 s')

    def test_task_over_threshold_is_not_continued(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT - 1

        with self.assertRaises(KataraTaskTimeoutError):
            self.task.run()

        self.on_continue_cb.assert_not_called()


class TestGetScopes(unittest.TestCase):
    def setUp(self):
        patch('katara.katara_worker.tasks.utcnow_timestamp',
              return_value=NOW).start()
        self.katara_cl = patch(
            'katara.katara_worker.tasks.KataraClient').start().return_value
        self.katara_cl.task_get.return_value = (
            200, {'schedule': {'recipient': {'scope_id': 'org-id'}}})
        self.rest_cl = patch(
            'katara.katara_worker.tasks.RestClient').start().return_value
        self.rest_cl.organization_get.return_value = (
            200, {'id': 'org-id', 'pool_id': 'pool-id', 'disabled': False})
        self.rest_cl.pool_get.return_value = (200, {'children': []})
        self.on_continue_cb = Mock()
        self.task = GetScopes(
            body={'task_id': 'task-id', 'last_update': NOW,
                  'tries_count': 0},
            message=Mock(),
            config_cl=Mock(),
            on_continue_cb=self.on_continue_cb,
            on_complete_cb=Mock(),
            task_timeout=TASK_TIMEOUT,
        )

    def tearDown(self):
        patch.stopall()

    def test_enabled_organization_task_continues(self):
        self.task.execute()

        self.on_continue_cb.assert_called_once()

    def test_disabled_organization_task_completes(self):
        self.rest_cl.organization_get.return_value = (
            200, {'id': 'org-id', 'pool_id': 'pool-id', 'disabled': True})

        self.task.execute()

        self.katara_cl.task_update.assert_called_once_with(
            'task-id',
            result='{"skip_reason": "organization_disabled"}',
            state=TaskState.COMPLETED,
        )

    def test_disabled_organization_task_is_not_continued(self):
        self.rest_cl.organization_get.return_value = (
            200, {'id': 'org-id', 'pool_id': 'pool-id', 'disabled': True})

        self.task.execute()

        self.on_continue_cb.assert_not_called()


class TestGenerateReportData(unittest.TestCase):
    def setUp(self):
        patch('katara.katara_worker.tasks.utcnow_timestamp',
              return_value=NOW).start()
        self.katara_cl = patch(
            'katara.katara_worker.tasks.KataraClient').start().return_value
        self.katara_cl.task_get.return_value = (200, {
            'schedule': {
                'report': {'module_name': 'organization_expenses'},
                'recipient': {'scope_id': 'org-id'},
            },
            'result': json.dumps({'user_role': {'user_id': 'user-id'}}),
        })
        rest_cl = patch(
            'katara.katara_worker.tasks.RestClient').start().return_value
        rest_cl.organization_get.return_value = (200, {'id': 'org-id'})
        self.response = Mock(
            spec=requests.Response,
            status_code=500,
            **{'json.return_value': {'error': {'error_code': 'OE0000'}}},
        )
        self.create_report = patch(
            'katara.katara_worker.tasks.create_report',
            side_effect=requests.HTTPError(response=self.response),
        ).start()
        self.publish_activities_task = patch(
            'katara.katara_worker.tasks.SetFailed.publish_activities_task'
        ).start()
        self.on_continue_cb = Mock()
        self.task = GenerateReportData(
            body={'task_id': 'task-id', 'last_update': NOW,
                  'tries_count': 0},
            message=Mock(),
            config_cl=Mock(),
            on_continue_cb=self.on_continue_cb,
            on_complete_cb=Mock(),
            task_timeout=TASK_TIMEOUT,
        )

    def tearDown(self):
        patch.stopall()

    def test_expired_task_does_not_generate_report(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT - 1

        with self.assertRaises(KataraTaskTimeoutError):
            self.task.run()

        self.create_report.assert_not_called()

    def test_no_cloud_accounts_before_request_task_completes(self):
        self.create_report.side_effect = NoCloudAccountsError('org-id')

        self.task.run()

        self.katara_cl.task_update.assert_called_once_with(
            'task-id',
            result=json.dumps({
                'user_role': {'user_id': 'user-id'},
                'skip_reason': 'no_cloud_accounts',
            }),
            state=TaskState.COMPLETED,
        )

    def test_no_cloud_accounts_task_completes(self):
        self.response.status_code = 424
        self.response.json.return_value = {
            'error': {'error_code': 'OE0445'}}

        self.task.run()

        self.katara_cl.task_update.assert_called_once_with(
            'task-id',
            result=json.dumps({
                'user_role': {'user_id': 'user-id'},
                'skip_reason': 'no_cloud_accounts',
            }),
            state=TaskState.COMPLETED,
        )

    def test_no_cloud_accounts_task_is_not_reported_as_failed(self):
        self.response.status_code = 424
        self.response.json.return_value = {
            'error': {'error_code': 'OE0445'}}

        self.task.run()

        self.publish_activities_task.assert_not_called()

    def test_other_failed_dependency_task_fails(self):
        self.response.status_code = 424

        with self.assertRaises(requests.HTTPError):
            self.task.run()

        self.katara_cl.task_update.assert_called_once_with(
            'task-id', state=TaskState.ERROR)

    def test_client_error_task_is_not_retried(self):
        for status_code in (400, 403, 404, 409):
            with self.subTest(status_code=status_code):
                self.on_continue_cb.reset_mock()
                self.response.status_code = status_code

                with self.assertRaises(requests.HTTPError):
                    self.task.run()

                self.on_continue_cb.assert_not_called()

    def test_retryable_error_task_is_retried(self):
        for status_code in (408, 429, 500, 503):
            with self.subTest(status_code=status_code):
                self.on_continue_cb.reset_mock()
                self.response.status_code = status_code

                with self.assertRaises(requests.HTTPError):
                    self.task.run()

                self.on_continue_cb.assert_called_once()


class TestPutToHerald(unittest.TestCase):
    def setUp(self):
        self.katara_cl = patch(
            'katara.katara_worker.tasks.KataraClient').start().return_value
        self.katara_cl.task_get.return_value = (
            200, {'result': '{"download_url": "url"}'})
        self.on_complete_cb = Mock()
        self.task = PutToHerald(
            body={'task_id': 'task-id', 'last_update': NOW,
                  'tries_count': 0},
            message=Mock(),
            config_cl=Mock(),
            on_continue_cb=Mock(),
            on_complete_cb=self.on_complete_cb,
        )

    def tearDown(self):
        patch.stopall()

    def test_task_is_sent_to_herald(self):
        self.task.run()

        self.on_complete_cb.assert_called_once_with(
            {'download_url': 'url', 'task_id': 'task-id', 'retries': 10})


if __name__ == '__main__':
    unittest.main()
