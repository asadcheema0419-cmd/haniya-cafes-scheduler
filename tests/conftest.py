import os
import sys
import tempfile
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

import app as app_module
import database


@pytest.fixture
def client():
    fd, path = tempfile.mkstemp(suffix=".db")
    app_module.app.config["DATABASE"] = path
    app_module.app.config["TESTING"] = True
    database.init_db(path)
    with app_module.app.test_client() as client:
        yield client
    os.close(fd)
    os.remove(path)
