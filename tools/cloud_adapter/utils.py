import functools
from collections.abc import Iterator

BYTES_IN_GB = 1024 * 1024 * 1024
BYTES_IN_MIB = 1024 * 1024


def gbs_to_bytes(gbs):
    return gbs * BYTES_IN_GB if gbs else 0


def mibs_to_bytes(mibs):
    return mibs * BYTES_IN_MIB if mibs else 0


class CloudParameter:
    def __init__(self, name, type, required, protected=False,
                 dependencies=None, default=None, readonly=False,
                 check_len=True):
        self.name = name
        self.type = type
        self.required = required
        self.protected = protected
        self.dependencies = dependencies
        self.default = default
        self.readonly = readonly
        self.check_len = check_len


def convert_errors(convert):
    """Decorator replacing cloud SDK exceptions with adapter ones:
    convert(exc) returns an adapter exception to raise instead, or None to
    keep the original. Lazy results (iterators) are wrapped as well, since
    cloud SDKs make requests while they are iterated"""
    def _raise_converted(exc):
        converted = convert(exc)
        if converted is None:
            raise exc
        raise converted from exc

    def _iterate(iterator):
        try:
            yield from iterator
        except Exception as exc:
            _raise_converted(exc)

    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            try:
                result = func(*args, **kwargs)
            except Exception as exc:
                _raise_converted(exc)
            if isinstance(result, Iterator):
                return _iterate(result)
            return result
        return wrapper
    return decorator
