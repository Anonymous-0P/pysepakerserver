import uuid

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from django.db import transaction
from django.db.models import F
from django.conf import settings
from django.views.decorators.cache import cache_page

from .models import SpeakerRequest
from .serializers import (
    SpeakerRequestCreateSerializer,
    SpeakerRequestUpdateSerializer,
)
from .community_catalog import get_community_category
from .email_tasks import send_mail_async
from apps.users.permissions import IsSpeaker, IsOrganizer
from apps.speakers.models import SpeakerProfile


# =====================================================
# CREATE SPEAKER REQUEST + AUTO EMAIL
# =====================================================
@api_view(["POST"])
@permission_classes([IsAuthenticated, IsOrganizer])
def create_speaker_request(request):
    serializer = SpeakerRequestCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    speaker = data["speaker"]
    organizer_email = data.get("organizer_email") or request.user.email
    organizer_name = data.get("organizer_name", "")

    speaker_request = SpeakerRequest.objects.create(
        organizer=request.user,
        speaker=speaker,
        event_title=data.get("event_title"),
        reason=data.get("reason") or data.get("description", ""),
        duration_days=data.get("duration_days"),
        organizer_name=organizer_name,
        organizer_email=organizer_email,
        lecture=data.get("lecture"),
        lecture_language=data.get("lecture_language"),
        talk_format=data.get("talk_format"),
        description=data.get("description"),
        audience_size=data.get("audience_size"),
        host_type=data.get("host_type"),
        host_name=data.get("host_name"),
        current_location=data.get("current_location"),
        python_community=data.get("python_community"),
        start_date=data.get("start_date") or None,
        end_date=data.get("end_date") or None,
        street_address=data.get("street_address"),
        city=data.get("city"),
        state=data.get("state"),
        country=data.get("country"),
        postal_code=data.get("postal_code"),
        contact_name=data.get("contact_name"),
        contact_email=data.get("contact_email"),
    )

    # =========================
    # EMAIL LINKS
    # =========================
    frontend_base = settings.FRONTEND_BASE_URL.rstrip("/")

    accept_url = (
        f"{frontend_base}/speaker-response/"
        f"{speaker_request.token}?action=accept"
    )

    reject_url = (
        f"{frontend_base}/speaker-response/"
        f"{speaker_request.token}?action=reject"
    )

    # =========================
    # SEND EMAIL
    # =========================
    community_category = get_community_category(speaker_request.python_community)
    email_kwargs = {
        "subject": "New Python Speaker Invitation",
        "message": f"""
Hello {speaker.name},

You have received a new Python speaker request. Below are the full details.

Organizer Username: {request.user.username}
Organizer Name: {speaker_request.organizer_name}
Organizer Email: {speaker_request.organizer_email or request.user.email}
Selected Speaker: {speaker.name}
Speaker Expertise: {speaker.python_expertise}

Current Location: {speaker_request.current_location}
Nearest Python Community: {speaker_request.python_community}
Community Category: {community_category or "Other"}

Event Title: {speaker_request.event_title}
Lecture: {speaker_request.lecture}
Lecture Language: {speaker_request.lecture_language}
Talk Format: {speaker_request.talk_format}
Description: {speaker_request.description}
Duration: {speaker_request.duration_days} day(s)

Audience Size: {speaker_request.audience_size or "N/A"}
Host Type: {speaker_request.host_type}
Host Name: {speaker_request.host_name}

Start Date: {speaker_request.start_date or "N/A"}
End Date: {speaker_request.end_date or "N/A"}

Street Address: {speaker_request.street_address}
City: {speaker_request.city}
State/Province: {speaker_request.state}
Country: {speaker_request.country}
Postal Code: {speaker_request.postal_code}

Contact Name: {speaker_request.contact_name}
Contact Email: {speaker_request.contact_email}

----------------------------------
ACCEPT REQUEST:
{accept_url}

REJECT REQUEST:
{reject_url}
----------------------------------

If you reject, you will be asked to provide a reason.

— PySpeaker Team
""",
        "from_email": settings.DEFAULT_FROM_EMAIL,
        "recipient_list": [speaker.email],  # ✅ CORRECT
        "fail_silently": False,
    }
    transaction.on_commit(lambda: send_mail_async(**email_kwargs))

    return Response(
        {"message": "Request created and email sent to speaker"},
        status=status.HTTP_201_CREATED
    )


# =====================================================
# SPEAKER ACCEPT / REJECT (FROM EMAIL)
# =====================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def respond_to_request(request, token):
    action = request.data.get("action")

    try:
        speaker_request = SpeakerRequest.objects.get(token=token)
    except SpeakerRequest.DoesNotExist:
        return Response(
            {"error": "Invalid or expired token"},
            status=status.HTTP_404_NOT_FOUND
        )

    if speaker_request.status != "pending":
        return Response(
            {"error": "Request already handled"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if action == "accept":
        speaker_request.status = "accepted"
        speaker_request.rejection_reason = None

    elif action == "reject":
        speaker_request.status = "rejected"
        rejection_reason = request.data.get("rejection_reason", "").strip()
        if not rejection_reason:
            return Response(
                {"error": "Rejection reason is required."},
                status=status.HTTP_400_BAD_REQUEST
            )
        speaker_request.rejection_reason = rejection_reason

    else:
        return Response(
            {"error": "Invalid action"},
            status=status.HTTP_400_BAD_REQUEST
        )

    speaker_request.save()

    if speaker_request.status == "accepted":
        speaker = speaker_request.speaker
        recipient_email = speaker_request.speaker_email or speaker.email
        community_category = get_community_category(speaker_request.python_community)
        email_kwargs = {
            "subject": "Thank you for accepting the invitation",
            "message": (
                f"Hello {speaker.name},\n\n"
                "Thank you for accepting the PySpeaker invitation. "
                "We appreciate your time and look forward to your session.\n\n"
                f"Event Title: {speaker_request.event_title}\n"
                f"Lecture: {speaker_request.lecture}\n"
                f"Dates: {speaker_request.start_date or 'N/A'} to {speaker_request.end_date or 'N/A'}\n"
                f"Location: {speaker_request.city or '--'}{', ' + speaker_request.state if speaker_request.state else ''}{', ' + speaker_request.country if speaker_request.country else ''}\n\n"
                "— PySpeaker Team\n"
            ),
            "from_email": settings.DEFAULT_FROM_EMAIL,
            "recipient_list": [recipient_email],
            "fail_silently": False,
        }
        transaction.on_commit(lambda: send_mail_async(**email_kwargs))

    return Response(
        {"message": f"Request {speaker_request.status} successfully"}
    )


# =====================================================
# SPEAKER DASHBOARD - LIST MY REQUESTS
# =====================================================
@api_view(["GET"])
@permission_classes([IsAuthenticated, IsSpeaker])
def speaker_requests(request):
    try:
        speaker = SpeakerProfile.objects.get(user=request.user)
    except SpeakerProfile.DoesNotExist:
        return Response(
            {"error": "Speaker profile not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    if not speaker.is_approved:
        return Response(
            {"error": "Speaker profile not approved"},
            status=status.HTTP_403_FORBIDDEN
        )

    requests = (
        SpeakerRequest.objects.filter(speaker=speaker)
        .order_by("-created_at")
        .values(
            "id",
            "event_title",
            "lecture",
            "lecture_language",
            "talk_format",
            "description",
            "reason",
            "duration_days",
            "organizer_name",
            "organizer_email",
            "audience_size",
            "host_name",
            "host_type",
            "current_location",
            "python_community",
            "city",
            "state",
            "country",
            "street_address",
            "postal_code",
            "contact_name",
            "contact_email",
            "start_date",
            "end_date",
            "status",
            "created_at",
        )
    )

    return Response(list(requests))


# =====================================================
# ORGANIZER DASHBOARD - LIST MY REQUESTS
# =====================================================
@api_view(["GET"])
@permission_classes([IsAuthenticated, IsOrganizer])
def organizer_requests(request):
    requests = (
        SpeakerRequest.objects.filter(organizer=request.user)
        .select_related("organizer__userprofile")
        .annotate(
            organizer_community_affiliation=F(
                "organizer__userprofile__organizer_community_affiliation"
            ),
            organizer_community_name=F(
                "organizer__userprofile__organizer_community_name"
            ),
        )
        .order_by("-created_at")
        .values(
            "id",
            "event_title",
            "lecture",
            "lecture_language",
            "talk_format",
            "description",
            "reason",
            "duration_days",
            "audience_size",
            "host_name",
            "host_type",
            "current_location",
            "python_community",
            "city",
            "state",
            "country",
            "street_address",
            "postal_code",
            "contact_name",
            "contact_email",
            "start_date",
            "end_date",
            "status",
            "rejection_reason",
            "created_at",
            "speaker__name",
            "speaker__user__username",
            "organizer_community_affiliation",
            "organizer_community_name",
        )
    )

    return Response(list(requests))


# =====================================================
# ORGANIZER MODIFY PROPOSAL
# =====================================================
@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsOrganizer])
def update_organizer_proposal(request, request_id):
    try:
        speaker_request = SpeakerRequest.objects.get(
            id=request_id,
            organizer=request.user
        )
    except SpeakerRequest.DoesNotExist:
        return Response(
            {"error": "Speaker request not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = SpeakerRequestUpdateSerializer(
        instance=speaker_request,
        data=request.data,
        partial=True,
    )
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    allowed_fields = list(serializer.validated_data.keys())
    original_values = {
        field: getattr(speaker_request, field)
        for field in allowed_fields
    }
    update_fields = []

    for field, value in serializer.validated_data.items():
        setattr(speaker_request, field, value)
        update_fields.append(field)

    if update_fields:
        # reset speaker response and token for re-approval
        speaker_request.status = "pending"
        speaker_request.rejection_reason = None
        speaker_request.token = uuid.uuid4()
        update_fields.extend(["status", "rejection_reason", "token"])
        speaker_request.save(update_fields=update_fields)

        updated_lines = []
        for field in allowed_fields:
            if field not in update_fields:
                continue
            before = original_values.get(field)
            after = getattr(speaker_request, field)
            if field in {"start_date", "end_date"}:
                before = before.isoformat() if before else "N/A"
                after = after.isoformat() if after else "N/A"
            updated_lines.append(f"{field.replace('_', ' ').title()}: {before} -> {after}")

        frontend_base = settings.FRONTEND_BASE_URL.rstrip("/")
        accept_url = (
            f"{frontend_base}/speaker-response/"
            f"{speaker_request.token}?action=accept"
        )
        reject_url = (
            f"{frontend_base}/speaker-response/"
            f"{speaker_request.token}?action=reject"
        )

        speaker = speaker_request.speaker
        recipient_email = speaker_request.speaker_email or speaker.email
        community_category = get_community_category(speaker_request.python_community)

        email_kwargs = {
            "subject": "Updated Python Speaker Invitation",
            "message": (
                f"Hello {speaker.name},\n\n"
                "The organizer has updated the proposal. Here are the changes:\n\n"
                + ("\n".join(updated_lines) if updated_lines else "No field changes detected.") +
                "\n\n--- Full Request Details ---\n"
                f"Organizer Username: {speaker_request.organizer.username}\n"
                f"Organizer Name: {speaker_request.organizer_name}\n"
                f"Organizer Email: {speaker_request.organizer_email or speaker_request.organizer.email}\n\n"
                f"Current Location: {speaker_request.current_location}\n"
                f"Nearest Python Community: {speaker_request.python_community}\n\n"
                f"Community Category: {community_category or 'Other'}\n\n"
                f"Event Title: {speaker_request.event_title}\n"
                f"Lecture: {speaker_request.lecture}\n"
                f"Lecture Language: {speaker_request.lecture_language}\n"
                f"Talk Format: {speaker_request.talk_format}\n"
                f"Description: {speaker_request.description}\n"
                f"Duration: {speaker_request.duration_days} day(s)\n\n"
                f"Audience Size: {speaker_request.audience_size or 'N/A'}\n"
                f"Host Type: {speaker_request.host_type}\n"
                f"Host Name: {speaker_request.host_name}\n\n"
                f"Start Date: {speaker_request.start_date or 'N/A'}\n"
                f"End Date: {speaker_request.end_date or 'N/A'}\n\n"
                f"Street Address: {speaker_request.street_address}\n"
                f"City: {speaker_request.city}\n"
                f"State/Province: {speaker_request.state}\n"
                f"Country: {speaker_request.country}\n"
                f"Postal Code: {speaker_request.postal_code}\n\n"
                f"Contact Name: {speaker_request.contact_name}\n"
                f"Contact Email: {speaker_request.contact_email}\n\n"
                "----------------------------------\n"
                f"ACCEPT REQUEST:\n{accept_url}\n\n"
                f"REJECT REQUEST:\n{reject_url}\n"
                "----------------------------------\n\n"
                "Please accept or reject this updated request.\n\n"
                "— PySpeaker Team\n"
            ),
            "from_email": settings.DEFAULT_FROM_EMAIL,
            "recipient_list": [recipient_email],
            "fail_silently": False,
        }
        transaction.on_commit(lambda: send_mail_async(**email_kwargs))

    return Response(
        {
            "message": "Proposal updated",
            "id": speaker_request.id,
            "updated_fields": update_fields,
        }
    )


# =====================================================
# PUBLIC STATS (HOMEPAGE)
# =====================================================
@cache_page(settings.PUBLIC_API_CACHE_SECONDS)
@api_view(["GET"])
@permission_classes([AllowAny])
def public_request_stats(request):
    accepted = (
        SpeakerRequest.objects.filter(status="accepted")
        .exclude(event_title="")
        .order_by("-created_at")
    )

    total_talks = accepted.count()
    talk_titles = list(
        accepted.values_list("event_title", flat=True).distinct()[:8]
    )

    return Response(
        {
            "total_talks": total_talks,
            "talk_titles": talk_titles,
        }
    )
