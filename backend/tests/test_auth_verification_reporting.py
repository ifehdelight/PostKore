from __future__ import annotations

import pytest

from tests.auth_verification import CheckStatus, check


def test_check_renders_blocked_and_pass_statuses(capsys: pytest.CaptureFixture[str]) -> None:
    check("blocked example", CheckStatus.BLOCKED)
    check("passing example", CheckStatus.PASS)
    check("failing example", CheckStatus.FAIL)

    output = capsys.readouterr().out
    assert "BLOCKED: blocked example" in output
    assert "PASS: passing example" in output
    assert "FAIL: failing example" in output


def test_cleanup_status_mapping_remains_available() -> None:
    cleanup_ok = True
    mapped = CheckStatus.PASS if cleanup_ok else CheckStatus.FAIL
    assert mapped is CheckStatus.PASS

    cleanup_ok = False
    mapped = CheckStatus.PASS if cleanup_ok else CheckStatus.FAIL
    assert mapped is CheckStatus.FAIL
