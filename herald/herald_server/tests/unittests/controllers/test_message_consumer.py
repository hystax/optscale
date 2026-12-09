import json

import pika
import pytest
from pika.adapters.tornado_connection import TornadoConnection
from pika.channel import Channel
from tornado.ioloop import IOLoop

from herald.herald_server.controllers.message_consumer import Consumer
from herald.herald_server.utils import EXECUTOR_THREADS

QUEUE = "events_queue"


@pytest.fixture
def channel(mocker):
    channel = mocker.create_autospec(Channel, instance=True)
    channel.is_open = True
    return channel


@pytest.fixture
def connection(mocker):
    connection = mocker.create_autospec(TornadoConnection, instance=True)
    connection.ioloop = mocker.create_autospec(IOLoop, instance=True)
    connection.is_open = True
    return connection


@pytest.fixture
def consumer(connection, channel):
    consumer = Consumer(QUEUE, "rabbit", 5672, "user", "password")
    consumer._connection = connection
    consumer._channel = channel
    return consumer


@pytest.fixture
def delivery(mocker):
    delivery = mocker.Mock(spec=pika.spec.Basic.Deliver)
    delivery.delivery_tag = 7
    return delivery


def test_on_message_acknowledges_from_the_io_loop(consumer, connection, channel, delivery):
    consumer.consume_callback = lambda body, ack: ack()

    Consumer.on_message.__wrapped__(consumer, channel, delivery, pika.BasicProperties(), b"{}")  # act

    connection.ioloop.add_callback.assert_called_once_with(consumer.acknowledge_message, channel, 7)
    channel.basic_ack.assert_not_called()


def test_acknowledge_message_acks_on_the_delivering_channel(consumer, channel):
    consumer.acknowledge_message(channel, 7)  # act

    channel.basic_ack.assert_called_once_with(7)


def test_acknowledge_message_drops_ack_from_a_previous_channel(mocker, consumer, channel):
    previous_channel = mocker.create_autospec(Channel, instance=True)
    previous_channel.is_open = True

    consumer.acknowledge_message(previous_channel, 7)  # act

    previous_channel.basic_ack.assert_not_called()
    channel.basic_ack.assert_not_called()


def test_acknowledge_message_drops_ack_from_a_closed_channel(consumer, channel):
    channel.is_open = False

    consumer.acknowledge_message(channel, 7)  # act

    channel.basic_ack.assert_not_called()


@pytest.mark.parametrize(
    ("publish", "queue"),
    [
        ("publish_message", QUEUE),
        ("publish_delayed_message", f"{QUEUE}_delayed"),
    ],
)
def test_publish_is_sent_from_the_io_loop(consumer, connection, channel, publish, queue):
    message = {"retries": 4}

    getattr(consumer, publish)(message)  # act

    connection.ioloop.add_callback.assert_called_once_with(consumer._publish_message, message, queue)
    channel.basic_publish.assert_not_called()


def test_publish_message_publishes_persistent_message(consumer, channel):
    consumer._publish_message({"retries": 4}, QUEUE)  # act

    channel.basic_publish.assert_called_once_with(
        "", QUEUE, json.dumps({"retries": 4}), properties=pika.BasicProperties(delivery_mode=2)
    )


def test_publish_message_skips_closed_channel(consumer, channel):
    channel.is_open = False

    consumer._publish_message({"retries": 4}, QUEUE)  # act

    channel.basic_publish.assert_not_called()


def test_publish_message_logs_missing_channel(consumer, caplog):
    consumer._channel = None

    consumer._publish_message({"retries": 4}, QUEUE)  # act

    assert "Rabbit connection not available" in caplog.text


def test_start_consuming_limits_unacknowledged_messages_to_worker_threads(consumer, channel):
    consumer.start_consuming()  # act

    channel.basic_qos.assert_called_once_with(prefetch_count=EXECUTOR_THREADS, callback=consumer.on_basic_qos_ok)
    channel.basic_consume.assert_not_called()


def test_on_basic_qos_ok_starts_consuming(consumer, channel):
    consumer.on_basic_qos_ok(None)  # act

    channel.basic_consume.assert_called_once_with(QUEUE, consumer.on_message)


def test_on_channel_open_watches_channel_close(consumer, channel):
    consumer.on_channel_open(channel)  # act

    channel.add_on_close_callback.assert_called_once_with(consumer.on_channel_closed)


def test_on_channel_closed_closes_connection_to_reconnect(consumer, connection, channel):
    consumer.on_channel_closed(channel, pika.exceptions.ChannelClosedByBroker(406, "unknown delivery tag"))

    connection.close.assert_called_once_with()
    assert consumer._channel is None


def test_on_channel_closed_leaves_closing_connection_alone(consumer, connection, channel):
    connection.is_open = False

    consumer.on_channel_closed(channel, pika.exceptions.ConnectionClosed(320, "connection lost"))

    connection.close.assert_not_called()
