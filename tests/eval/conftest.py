"""Quiets application logging so the eval report is readable.

Psynapse configures loguru at DEBUG during import; removing handlers at
conftest import time is undone by that. The fixture runs after collection, when
imports are complete.
"""

import sys

import pytest
from loguru import logger


@pytest.fixture(scope="session", autouse=True)
def _quiet_application_logs():
    logger.remove()
    logger.add(sys.stderr, level="WARNING")
    yield
