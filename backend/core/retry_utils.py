import time
import logging
from functools import wraps

logger = logging.getLogger(__name__)

def retry(retries=3, backoff_factor=2):
    """
    Retry decorator with exponential backoff.
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            attempt = 0
            delay = 1
            while attempt < retries:
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    attempt += 1
                    logging.warning(f"Attempt {attempt}/{retries} failed for {func.__name__}: {e}")
                    if attempt >= retries:
                        raise
                    time.sleep(delay)
                    delay *= backoff_factor
        return wrapper
    return decorator
