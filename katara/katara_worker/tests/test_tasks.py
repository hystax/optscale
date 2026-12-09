import unittest
from unittest.mock import Mock, patch

from katara.katara_worker.consts import TaskState
from katara.katara_worker.tasks import (
    CheckTimeoutThreshold, GetScopes, KataraTaskTimeoutError)

NOW = 1_000_000
TASK_TIMEOUT = 7200


class TestCheckTimeoutThreshold(unittest.TestCase):
    def setUp(self):
        patch('katara.katara_worker.tasks.utcnow_timestamp',
              return_value=NOW).start()
        self.on_continue_cb = Mock()
        self.task = CheckTimeoutThreshold(
            body={'task_id': 'task-id', 'last_update': NOW,
                  'tries_count': 0},
            message=Mock(),
            config_cl=Mock(**{
                'katara_worker_task_timeout.return_value': TASK_TIMEOUT}),
            on_continue_cb=self.on_continue_cb,
            on_complete_cb=Mock(),
        )

    def tearDown(self):
        patch.stopall()

    def test_task_within_threshold_continues(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT

        self.task.execute()

        self.on_continue_cb.assert_called_once_with(
            {'task_id': 'task-id', 'last_update': NOW, 'tries_count': 0})

    def test_task_over_threshold_raises_with_message(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT - 1

        with self.assertRaises(KataraTaskTimeoutError) as raised:
            self.task.execute()

        self.assertEqual(str(raised.exception),
                         '7201 s since the previous step, limit 7200 s')

    def test_task_over_threshold_is_not_continued(self):
        self.task.body['last_update'] = NOW - TASK_TIMEOUT - 1

        with self.assertRaises(KataraTaskTimeoutError):
            self.task.execute()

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
            config_cl=Mock(**{
                'katara_worker_task_timeout.return_value': TASK_TIMEOUT}),
            on_continue_cb=self.on_continue_cb,
            on_complete_cb=Mock(),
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


if __name__ == '__main__':
    unittest.main()
