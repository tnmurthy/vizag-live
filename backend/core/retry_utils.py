import asyncio
import time
import logging
from functools import wraps
import inspect

logger = logging.getLogger(__name__)


def retry(retries: int = 3, backoff_factor: int = 2):
    """
    Retry decorator with exponential backoff.
    Works on both regular and async functions.

    Usage:
        @retry(retries=3, backoff_factor=2)
        async def fetch_data(): ...

        @retry(retries=3)
        def scrape_page(): ...
    """
    def decorator(func):
        if inspect.iscoroutinefunction(func):
            @wraps(func)
            async def async_wrapper(*args, **kwargs):
                delay = 1
                for attempt in range(1, retries + 1):
                    try:
                        return await func(*args, **kwargs)
                    except Exception as e:
                        logger.warning(
                            f"Attempt {attempt}/{retries} failed for {func.__name__}: {e}"
                        )
                        if attempt >= retries:
                            raise
                        await asyncio.sleep(delay)
                        delay *= backoff_factor
            return async_wrapper
        else:
            @wraps(func)
            def sync_wrapper(*args, **kwargs):
                delay = 1
                for attempt in range(1, retries + 1):
                    try:
                        return func(*args, **kwargs)
                    except Exception as e:
                        logger.warning(
                            f"Attempt {attempt}/{retries} failed for {func.__name__}: {e}"
                        )
                        if attempt >= retries:
                            raise
                        time.sleep(delay)
                        delay *= backoff_factor
            return sync_wrapper
    return decorator
