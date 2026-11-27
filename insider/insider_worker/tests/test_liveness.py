import os
import signal
import tempfile
import time
import unittest

from insider.insider_worker import liveness
from insider.insider_worker import main as worker_main


class TestLiveness(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.tmp.name, 'alive')
        os.environ['LIVENESS_FILE'] = self.path
        liveness._last_touch = 0.0

    def tearDown(self):
        os.environ.pop('LIVENESS_FILE', None)
        self.tmp.cleanup()

    def test_touch_creates_and_rate_limits(self):
        liveness.touch()
        self.assertTrue(os.path.exists(self.path))
        first = os.stat(self.path).st_mtime_ns
        os.utime(self.path, (0, 0))
        liveness.touch()  # within MIN_TOUCH_INTERVAL: no-op
        self.assertEqual(os.stat(self.path).st_mtime_ns, 0)
        liveness.touch(force=True)
        self.assertGreaterEqual(os.stat(self.path).st_mtime_ns, first)

    def test_touch_never_raises(self):
        os.environ['LIVENESS_FILE'] = os.path.join(
            self.tmp.name, 'missing', 'dir', 'alive')
        liveness.touch(force=True)

    def test_heartbeat_keeps_touching_until_exit(self):
        with liveness.heartbeat(interval=0.01) as thread:
            self.assertTrue(thread.is_alive())
            deadline = time.monotonic() + 2
            while not os.path.exists(self.path) and \
                    time.monotonic() < deadline:
                time.sleep(0.005)
            self.assertTrue(os.path.exists(self.path))
            os.utime(self.path, (0, 0))
            deadline = time.monotonic() + 2
            while os.stat(self.path).st_mtime_ns == 0 and \
                    time.monotonic() < deadline:
                time.sleep(0.005)
            # touched again by the thread while the caller was "blocked"
            self.assertNotEqual(os.stat(self.path).st_mtime_ns, 0)
        self.assertFalse(thread.is_alive())

    def test_heartbeat_stops_on_exception(self):
        with self.assertRaises(RuntimeError):
            with liveness.heartbeat(interval=0.01) as thread:
                raise RuntimeError('migration failed')
        self.assertFalse(thread.is_alive())


class TestSignals(unittest.TestCase):
    def test_sigterm_raises_system_exit(self):
        with self.assertRaises(SystemExit) as ctx:
            worker_main._terminate(signal.SIGTERM, None)
        self.assertEqual(ctx.exception.code, 0)

    def test_install_registers_handler(self):
        previous = signal.getsignal(signal.SIGTERM)
        try:
            worker_main.install_signal_handlers()
            self.assertIs(signal.getsignal(signal.SIGTERM),
                          worker_main._terminate)
        finally:
            signal.signal(signal.SIGTERM, previous)

    def test_system_exit_releases_context_managers(self):
        # the property the SIGTERM handler relies on: a BaseException
        # unwinds ``with`` blocks, so EtcdLock.__exit__ releases the key
        released = []

        class FakeLock:
            def __enter__(self):
                return self

            def __exit__(self, *exc):
                released.append(True)
                return False

        with self.assertRaises(SystemExit):
            with FakeLock():
                worker_main._terminate(signal.SIGTERM, None)
        self.assertEqual(released, [True])
