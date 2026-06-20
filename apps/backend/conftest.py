"""
Root conftest: configure pytest-asyncio.
"""
import pytest


def pytest_configure(config):
    """Register the asyncio mark so it's recognized even without the plugin."""
    config.addinivalue_line("markers", "asyncio: mark test as async")