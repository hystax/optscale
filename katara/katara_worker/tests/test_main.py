import unittest
from unittest.mock import Mock, patch

from katara.katara_worker.consts import TaskState
from katara.katara_worker.main import Worker

TASK_TIMEOUT = 7200


class TestWorkerTaskTimeout(unittest.TestCase):
    def setUp(self):
        self.katara_cl = patch(
            'katara.katara_worker.main.KataraClient').start().return_value
        self.katara_cl.task_get.return_value = (
            200, {'state': TaskState.CREATED})
        self.task_class = Mock()
        patch.dict('katara.katara_worker.main.TASKS_TRANSITIONS',
                   {TaskState.CREATED: self.task_class}).start()
        self.config_cl = Mock(**{
            'katara_worker_task_timeout.return_value': TASK_TIMEOUT})
        self.worker = Worker(Mock(), self.config_cl)

    def tearDown(self):
        patch.stopall()

    def test_task_receives_configured_timeout(self):
        self.worker.process_task({'task_id': 'task-id'}, Mock())

        self.assertEqual(
            self.task_class.call_args.kwargs['task_timeout'], TASK_TIMEOUT)

    def test_timeout_is_read_once_for_several_tasks(self):
        self.worker.process_task({'task_id': 'task-1'}, Mock())
        self.worker.process_task({'task_id': 'task-2'}, Mock())

        self.config_cl.katara_worker_task_timeout.assert_called_once_with()


if __name__ == '__main__':
    unittest.main()
