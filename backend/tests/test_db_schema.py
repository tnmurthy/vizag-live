"""
The backend's tables live in the `vizag` schema of the shared Supabase
project, not in `public` (which belongs to other apps). Every client must be
built through core.db.create_client so it targets that schema.
"""
from unittest.mock import patch

import core.db as db


def test_client_targets_configured_schema():
    with patch.object(db, "_supabase_create_client") as raw:
        db.create_client("https://example.supabase.co", "service-key")
    _, kwargs = raw.call_args
    assert kwargs["options"].schema == db.settings.SUPABASE_SCHEMA


def test_default_schema_is_vizag():
    assert db.settings.SUPABASE_SCHEMA == "vizag"


def test_no_module_builds_a_client_from_supabase_directly():
    import pathlib
    backend = pathlib.Path(db.__file__).resolve().parent.parent
    offenders = [
        str(p.relative_to(backend))
        for p in backend.rglob("*.py")
        if "tests" not in p.parts and p.name != "db.py"
        and "from supabase import create_client" in p.read_text(encoding="utf-8")
    ]
    assert offenders == []
