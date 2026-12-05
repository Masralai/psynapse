"""Quiets application logging so the eval report is readable.

Psynapse configures loguru at DEBUG during import; removing handlers at
conftest import time is undone by that. The fixture runs after collection, when
imports are complete.
"""

import sys

import pytest
from loguru import logger

# Re-exported so pytest discovers them; imported here rather than in each test
# module so test functions do not shadow the fixture names with parameters.
from tests.eval.surreal_fixture import (  # noqa: F401
    embedded_corpus,
    seeded_db,
)


@pytest.fixture(scope="session", autouse=True)
def _quiet_application_logs():
    logger.remove()
    logger.add(sys.stderr, level="WARNING")
    yield
