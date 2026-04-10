import logging
from concurrent.futures import ThreadPoolExecutor

from django.conf import settings
from django.core.mail import send_mail


logger = logging.getLogger(__name__)
_executor = ThreadPoolExecutor(max_workers=2)


def _send_mail_safe(kwargs):
    try:
        send_mail(**kwargs)
    except Exception:
        logger.exception("Async email failed.")


def send_mail_async(**kwargs):
    if not getattr(settings, "EMAIL_ASYNC_ENABLED", True):
        return send_mail(**kwargs)
    try:
        _executor.submit(_send_mail_safe, kwargs)
    except Exception:
        logger.exception("Failed to schedule async email; sending synchronously.")
        return send_mail(**kwargs)
