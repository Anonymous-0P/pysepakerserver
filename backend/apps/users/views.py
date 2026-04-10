from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import ScopedRateThrottle
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Q
from django.shortcuts import redirect
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from django.contrib.auth.tokens import default_token_generator
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken

from .models import UserProfile
from .serializers import RegisterUserSerializer, LoginUserSerializer
from .emails import send_verification_email
from apps.speakers.models import SpeakerProfile


# ==========================
# REGISTER USER (PUBLIC)
# ==========================
@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def register_user(request):
    serializer = RegisterUserSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    username = data["username"]
    email = data["email"]
    password = data["password"]
    role = data.get("role", "organizer")
    organizer_community_affiliation = data.get("organizer_community_affiliation", "")
    organizer_community_name = data.get("organizer_community_name", "")

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
    )
    user.is_active = False
    user.save(update_fields=["is_active"])

    if hasattr(user, "userprofile"):
        user.userprofile.role = role
        user.userprofile.organizer_community_affiliation = (
            organizer_community_affiliation if role == "organizer" else ""
        )
        user.userprofile.organizer_community_name = (
            organizer_community_name if role == "organizer" else ""
        )
        user.userprofile.save()

    transaction.on_commit(lambda: send_verification_email(user))

    return Response(
        {
            "message": "Registration successful. Please verify your email address.",
            "email_verification_required": True,
        },
        status=status.HTTP_201_CREATED,
    )


# ==========================
# LOGIN USER (PUBLIC)
# ==========================
@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def login_user(request):
    serializer = LoginUserSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    username = data.get("username")
    password = data.get("password")

    user_record = User.objects.filter(
        Q(username__iexact=username) | Q(email__iexact=username)
    ).first()
    if user_record and not user_record.is_active:
        return Response(
            {"error": "Email not verified. Please check your inbox."},
            status=status.HTTP_403_FORBIDDEN,
        )

    auth_username = user_record.username if user_record else username
    user = authenticate(username=auth_username, password=password)
    if not user:
        return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(user)
    role = "organizer"
    if hasattr(user, "userprofile") and isinstance(user.userprofile, UserProfile):
        role = user.userprofile.role

    speaker_profile_exists = False
    speaker_approved = None
    if role == "speaker":
        speaker_profile = SpeakerProfile.objects.filter(user=user).first()
        speaker_profile_exists = bool(speaker_profile)
        speaker_approved = bool(speaker_profile and speaker_profile.is_approved)

    return Response(
        {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "access_token": str(refresh.access_token),
            "refresh_token": str(refresh),
            "username": user.username,
            "role": role,
            "is_superuser": user.is_superuser,
            "speaker_profile_exists": speaker_profile_exists,
            "speaker_approved": speaker_approved,
        }
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def verify_email(request, uidb64, token):
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (User.DoesNotExist, ValueError, TypeError, OverflowError):
        user = None

    if user and default_token_generator.check_token(user, token):
        if not user.is_active:
            user.is_active = True
            user.save(update_fields=["is_active"])
        result = "verified=1"
    elif user and user.is_active:
        # Token may be stale if the link was already used; treat as verified.
        result = "verified=1"
    else:
        result = "verified=0"

    frontend_base = getattr(settings, "FRONTEND_BASE_URL", "").rstrip("/")
    if frontend_base:
        redirect_url = f"{frontend_base}/auth/login?{result}"
    else:
        redirect_url = f"/auth/login?{result}"
    return redirect(redirect_url)


register_user.throttle_scope = "register"
login_user.throttle_scope = "login"
