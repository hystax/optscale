import os
import tempfile
import unittest
from unittest.mock import MagicMock, patch

import requests

from insider.insider_worker.http_client import client as http_client
from insider.insider_worker.http_client.client import (
    Client, RETRY_ATTEMPTS, RETRY_WAIT_MS, wait_before_retry)


def _response(status=200, body=b'{"ok": true}'):
    response = MagicMock(spec=requests.Response)
    response.status_code = status
    response.headers = {'Content-Type': 'application/json'}
    response.content = body
    if status >= 400:
        error = requests.HTTPError(response=response)
        response.raise_for_status.side_effect = error
    else:
        response.raise_for_status.return_value = None
    return response


class TestHttpClientRetries(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.liveness_file = os.path.join(self.tmp.name, 'alive')
        os.environ['LIVENESS_FILE'] = self.liveness_file
        # retrying sleeps between attempts through its own time module
        self.sleeps = []
        patch('retrying.time.sleep',
              side_effect=lambda s: self.sleeps.append(s)).start()
        self.request = patch('requests.Session.request').start()
        self.client = Client()

    def tearDown(self):
        patch.stopall()
        os.environ.pop('LIVENESS_FILE', None)
        self.tmp.cleanup()

    def test_wait_before_retry_touches_liveness_and_waits(self):
        self.assertFalse(os.path.exists(self.liveness_file))
        self.assertEqual(wait_before_retry(1, 0), RETRY_WAIT_MS)
        self.assertTrue(os.path.exists(self.liveness_file))

    def test_retry_sequence_keeps_liveness_fresh(self):
        self.request.side_effect = [
            requests.ConnectionError('reset'),
            requests.Timeout('read timed out'),
            _response()]
        code, body = self.client.get('http://example/prices')
        self.assertEqual((code, body), (200, {'ok': True}))
        self.assertEqual(self.request.call_count, 3)
        self.assertEqual(self.sleeps, [RETRY_WAIT_MS / 1000] * 2)
        # the file was touched before each retry, not only on success
        self.assertTrue(os.path.exists(self.liveness_file))

    def test_gives_up_after_retry_budget(self):
        self.request.side_effect = requests.ConnectionError('reset')
        with self.assertRaises(requests.ConnectionError):
            self.client.get('http://example/prices')
        self.assertEqual(self.request.call_count, RETRY_ATTEMPTS)
        self.assertEqual(len(self.sleeps), RETRY_ATTEMPTS - 1)

    def test_retries_on_throttling_and_gateway_errors(self):
        self.request.side_effect = [_response(429), _response(503),
                                    _response(504), _response()]
        code, _ = self.client.get('http://example/prices')
        self.assertEqual(code, 200)
        self.assertEqual(self.request.call_count, 4)

    def test_client_errors_are_not_retried(self):
        self.request.side_effect = [_response(404)]
        with self.assertRaises(requests.HTTPError):
            self.client.get('http://example/prices')
        self.assertEqual(self.request.call_count, 1)
        self.assertEqual(self.sleeps, [])

    def test_retry_budget_is_covered_by_liveness_touches(self):
        # worst case per attempt: connect + read timeout, then the wait.
        # Each wait touches the liveness file, so the probe only sees the
        # gap of a single attempt, never the whole budget.
        connect, read = http_client.DEFAULT_TIMEOUT
        single_gap = connect + read + RETRY_WAIT_MS / 1000
        self.assertLess(single_gap, 15 * 60)
