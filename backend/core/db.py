from supabase import Client, ClientOptions
from supabase import create_client as _supabase_create_client

from core.config import settings


def create_client(url: str, key: str) -> Client:
    """Build a Supabase client bound to this app's schema.

    The database is shared with other apps, and this app's tables are in
    settings.SUPABASE_SCHEMA, not `public`. Every module imports this instead
    of supabase.create_client (enforced by tests/test_db_schema.py).
    """
    return _supabase_create_client(
        url, key, options=ClientOptions(schema=settings.SUPABASE_SCHEMA)
    )


def get_supabase_client() -> Client:
    """
    Returns a initialized Supabase client instance using project settings.
    """
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
