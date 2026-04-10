from django.conf import settings
from django.urls import reverse
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator

from apps.requests.email_tasks import send_mail_async


def _build_verify_url(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    frontend_base = getattr(settings, "FRONTEND_BASE_URL", "").rstrip("/")
    if frontend_base:
        return f"{frontend_base}/auth/verify-email/{uid}/{token}/"

    path = reverse("verify-email", kwargs={"uidb64": uid, "token": token})
    backend_base = getattr(settings, "BACKEND_BASE_URL", "").rstrip("/")
    if backend_base:
        return f"{backend_base}{path}"
    return path


def send_verification_email(user):
    verify_url = _build_verify_url(user)
    subject = "Verify your PySpeaker email"
    message = (
        f"Hi {user.username},\n\n"
        "Thanks for registering with PySpeaker.\n"
        "Please verify your email address by clicking the link below:\n\n"
        f"{verify_url}\n\n"
        "If you did not create this account, you can ignore this email.\n\n"
        "Team PySpeaker"
    )

    send_mail_async(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
    )
