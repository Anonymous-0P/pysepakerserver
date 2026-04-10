from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.shortcuts import render
from django.db.models import F

from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.throttling import ScopedRateThrottle

from apps.requests.models import SpeakerRequest
from apps.speakers.models import SpeakerProfile
from apps.users.serializers import LoginUserSerializer


# =========================
# PERMISSION
# =========================
class IsSuperUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)


# =========================
# ADMIN LOGIN (API)
# =========================
@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def admin_login(request):
    serializer = LoginUserSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=400,
        )

    username = serializer.validated_data.get("username")
    password = serializer.validated_data.get("password")

    user = authenticate(username=username, password=password)
    if not user:
        return Response({"error": "Invalid credentials."}, status=401)

    if not user.is_superuser:
        return Response({"error": "Only superuser can access admin panel."}, status=403)

    refresh = RefreshToken.for_user(user)

    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "access_token": str(refresh.access_token),
        "refresh_token": str(refresh),
        "username": user.username,
        "is_superuser": user.is_superuser,
    })


# =========================
# ⭐ EMPLOYEE LOGIN (API)
# =========================
@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def employee_login(request):
    serializer = LoginUserSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=400,
        )

    username = serializer.validated_data.get("username")
    password = serializer.validated_data.get("password")

    user = authenticate(username=username, password=password)

    if not user:
        return Response({"error": "Invalid credentials"}, status=401)

    # ⭐ Check role
    if not hasattr(user, "userprofile") or user.userprofile.role != "employee":
        return Response({"error": "User is not employee"}, status=403)

    refresh = RefreshToken.for_user(user)

    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "access_token": str(refresh.access_token),
        "refresh_token": str(refresh),
        "username": user.username,
        "role": "employee",
    })


admin_login.throttle_scope = "admin_login"
employee_login.throttle_scope = "employee_login"


# =========================
# ADMIN DASHBOARD API
# =========================
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsSuperUser])
def admin_dashboard(request):
    data = {
        "total_users": User.objects.count(),
        "total_speakers": SpeakerProfile.objects.count(),
        "approved_speakers": SpeakerProfile.objects.filter(is_approved=True).count(),
        "pending_speaker_requests": SpeakerRequest.objects.filter(status='pending').count(),
    }
    return Response(data)


# =========================
# TEMPLATE DASHBOARD (UI ONLY)
# =========================
def admin_dashboard_page(request):
    context = {
        "total_users": User.objects.count(),
        "total_speakers": SpeakerProfile.objects.count(),
        "approved_speakers": SpeakerProfile.objects.filter(is_approved=True).count(),
        "pending": SpeakerRequest.objects.filter(status='pending').count(),
        "accepted": SpeakerRequest.objects.filter(status='accepted').count(),
    }
    return render(request, "admin/index.html", context)


# =========================
# APPROVE SPEAKER
# =========================
@api_view(['POST'])
@permission_classes([IsAuthenticated, IsSuperUser])
def approve_speaker(request, id):
    try:
        speaker = SpeakerProfile.objects.get(id=id)
    except SpeakerProfile.DoesNotExist:
        return Response({"error": "Speaker not found"}, status=404)

    action = request.data.get('action')

    if action == 'approve':
        speaker.is_approved = True
        speaker.save()
        return Response({"message": "Speaker approved successfully"})

    if action == 'reject':
        speaker.is_approved = False
        speaker.save()
        return Response({"message": "Speaker rejected"})

    return Response({"error": "Invalid action"}, status=400)


# =========================
# LIST REQUESTS
# =========================
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsSuperUser])
def list_all_requests(request):
    requests = (
        SpeakerRequest.objects.select_related("organizer__userprofile")
        .annotate(
            organizer_community_affiliation=F(
                "organizer__userprofile__organizer_community_affiliation"
            ),
            organizer_community_name=F(
                "organizer__userprofile__organizer_community_name"
            ),
        )
        .values(
            "id",
            "event_title",
            "organizer__username",
            "organizer_name",
            "organizer_email",
            "organizer_community_affiliation",
            "organizer_community_name",
            "speaker__user__username",
            "lecture",
            "lecture_language",
            "talk_format",
            "description",
            "audience_size",
            "host_type",
            "host_name",
            "current_location",
            "python_community",
            "start_date",
            "end_date",
            "street_address",
            "city",
            "state",
            "country",
            "postal_code",
            "contact_name",
            "contact_email",
            "status",
            "created_at",
        )
    )
    return Response(requests)
