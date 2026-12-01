import io
import json

import boto3
import pytest
from freezegun import freeze_time

from herald.herald_server.processors.main import MainProcessor

BUCKET = "katara-reports"


@pytest.fixture
def reports():
    return {
        "task_a": {"email": ["a@example.com"], "template_type": "weekly_expense_report", "subject": "Report A"},
        "task_b": {"email": ["b@example.com"], "template_type": "pool_exceed_report", "subject": "Report B"},
    }


@pytest.fixture
def s3_client(mocker, reports):
    real_client = boto3.client(
        "s3",
        region_name="us-east-1",
        aws_access_key_id="test",
        aws_secret_access_key="test",
    )
    client = mocker.create_autospec(real_client, instance=True)
    client.get_object.side_effect = lambda Bucket, Key: {"Body": io.BytesIO(json.dumps(reports[Key]).encode())}
    mocker.patch("herald.herald_server.processors.main.boto3.client", autospec=True, return_value=client)
    return client


@pytest.fixture
def perform_email(mocker):
    return mocker.patch.object(MainProcessor, "perform_email", autospec=True)


@pytest.fixture
def processor(mocker):
    config_cl = mocker.MagicMock()
    config_cl.read_branch.return_value = {"host": "s3", "port": 8080, "access": "test", "secret": "test"}
    return MainProcessor(task_producer=mocker.MagicMock(), engine=None, config_cl=config_cl)


@freeze_time("2026-10-27T00:00:00Z")
def test_download_and_perform_email_sends_reports_processed_in_the_same_second(
    processor, s3_client, perform_email, reports
):
    get_report = s3_client.get_object.side_effect

    def download_while_other_report_runs(Bucket, Key):
        if Key == "task_a":
            processor.download_and_perform_email({"download_url": f"{BUCKET}/task_b"})
        return get_report(Bucket=Bucket, Key=Key)

    s3_client.get_object.side_effect = download_while_other_report_runs

    processor.download_and_perform_email({"download_url": f"{BUCKET}/task_a"})  # act

    assert [call.args[1] for call in perform_email.call_args_list] == [reports["task_b"], reports["task_a"]]


def test_download_and_perform_email_deletes_sent_report(processor, s3_client, perform_email):
    processor.download_and_perform_email({"download_url": f"{BUCKET}/task_a"}, cleanup_on_fail=False)  # act

    s3_client.delete_object.assert_called_once_with(Bucket=BUCKET, Key="task_a")


@pytest.mark.parametrize(("cleanup_on_fail", "expected_deletes"), [(True, 1), (False, 0)])
def test_download_and_perform_email_failure_deletes_report_only_on_last_attempt(
    processor, s3_client, perform_email, cleanup_on_fail, expected_deletes
):
    perform_email.side_effect = RuntimeError("SMTP down")

    with pytest.raises(RuntimeError):
        processor.download_and_perform_email({"download_url": f"{BUCKET}/task_a"}, cleanup_on_fail=cleanup_on_fail)

    assert s3_client.delete_object.call_count == expected_deletes


def test_process_task_acks_task_that_fails_to_process(processor, mocker):
    mocker.patch.object(MainProcessor, "close_session", autospec=True)
    ack_callback = mocker.Mock()

    with pytest.raises(AttributeError):
        processor.process_task(b"not json", ack_callback)

    ack_callback.assert_called_once_with()
