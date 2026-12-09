import unittest
from unittest.mock import Mock, patch

from katara.katara_worker.tasks import (
    CheckTimeoutThreshold, KataraTaskTimeoutError)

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


if __name__ == '__main__':
    unittest.main()
