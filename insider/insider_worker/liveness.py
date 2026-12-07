"""
File-based liveness signal for the worker.

The worker processes one task for hours inside the kombu consumer loop, so
"the process is alive" cannot be derived from log activity or from AMQP
traffic. Instead, the process touches a file whenever it makes progress
(every consumer loop iteration while idle, every page of prices while a
discovery runs) and the Kubernetes liveness probe checks that the file was
touched recently. A hang in any blocking call (HTTP, Mongo, AMQP) stops the
touches and the pod is restarted.
"""
import contextlib
import logging
import os
import threading
import time

LOG = logging.getLogger(__name__)
LIVENESS_FILE_ENV = 'LIVENESS_FILE'
DEFAULT_LIVENESS_FILE = '/tmp/insider-worker-alive'
# avoid touching the file on every single page when pages are fast
MIN_TOUCH_INTERVAL = 5  # seconds

_last_touch = 0.0


def liveness_file():
    return os.environ.get(LIVENESS_FILE_ENV, DEFAULT_LIVENESS_FILE)


def touch(force=False):
    """Record that the worker made progress. Never raises."""
    global _last_touch
    now = time.monotonic()
    if not force and now - _last_touch < MIN_TOUCH_INTERVAL:
        return
    path = liveness_file()
    try:
        with open(path, 'a', encoding='utf-8'):
            pass
        os.utime(path, None)
        _last_touch = now
    except OSError as exc:
        LOG.warning('Unable to touch liveness file %s: %s', path, exc)


HEARTBEAT_INTERVAL = 30  # seconds


@contextlib.contextmanager
def heartbeat(interval=HEARTBEAT_INTERVAL):
    """
    Keep the liveness signal fresh while the calling thread is blocked in a
    single long call that cannot report progress itself, e.g. a Mongo index
    build during migrations. Use sparingly: inside this block a genuine hang
    is not detected by the probe.
    """
    stop = threading.Event()

    def run():
        while not stop.is_set():
            touch(force=True)
            stop.wait(interval)

    thread = threading.Thread(target=run, name='liveness-heartbeat',
                              daemon=True)
    thread.start()
    try:
        yield thread
    finally:
        stop.set()
        thread.join(timeout=interval + 5)
