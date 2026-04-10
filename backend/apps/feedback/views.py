from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from apps.users.permissions import IsSpeaker, IsOrganizer
from apps.requests.models import SpeakerRequest
from .models import OrganizerFeedback, SpeakerFeedback, AttendeeFeedback
from .serializers import (
    OrganizerFeedbackCreateSerializer,
    SpeakerFeedbackCreateSerializer,
    AttendeeFeedbackCreateSerializer,
)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsOrganizer])
def create_organizer_feedback(request):
    serializer = OrganizerFeedbackCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    speaker_request_id = data["speaker_request_id"]

    try:
        speaker_request = SpeakerRequest.objects.get(id=speaker_request_id, organizer=request.user)
    except SpeakerRequest.DoesNotExist:
        return Response({"error": "Speaker request not found"}, status=status.HTTP_404_NOT_FOUND)

    feedback = OrganizerFeedback.objects.create(
        speaker_request=speaker_request,
        speaker=speaker_request.speaker,
        submitted_by=request.user,
        overall_performance=data.get("overall_performance", ""),
        overall_rating=data.get("overall_rating"),
        content_relevance_rating=data.get("content_relevance_rating"),
        delivery_clarity_rating=data.get("delivery_clarity_rating"),
        time_management_score=data.get("time_management_score"),
        audience_engagement=data.get("audience_engagement"),
        engagement_methods=data.get("engagement_methods", []),
        invite_again=data.get("invite_again"),
        session_descriptor=data.get("session_descriptor", ""),
        comments=data.get("comments", ""),
    )

    return Response({"message": "Organizer feedback submitted", "id": feedback.id}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsSpeaker])
def create_speaker_feedback(request):
    serializer = SpeakerFeedbackCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    speaker_request_id = data["speaker_request_id"]

    try:
        speaker_request = SpeakerRequest.objects.get(id=speaker_request_id)
    except SpeakerRequest.DoesNotExist:
        return Response({"error": "Speaker request not found"}, status=status.HTTP_404_NOT_FOUND)

    if speaker_request.speaker.user_id != request.user.id:
        return Response({"error": "Not allowed for this request"}, status=status.HTTP_403_FORBIDDEN)

    feedback = SpeakerFeedback.objects.create(
        speaker_request=speaker_request,
        speaker=speaker_request.speaker,
        submitted_by=request.user,
        host_experience=data.get("host_experience", ""),
        organizer_experience=data.get("organizer_experience", ""),
        institute_experience=data.get("institute_experience", ""),
        organizer_support_rating=data.get("organizer_support_rating"),
        communication_clarity_rating=data.get("communication_clarity_rating"),
        venue_ready=data.get("venue_ready"),
        venue_issues=data.get("venue_issues", []),
        schedule_rating=data.get("schedule_rating"),
        host_coordination_rating=data.get("host_coordination_rating"),
        speak_again=data.get("speak_again"),
        highlight_tags=data.get("highlight_tags", []),
        comments=data.get("comments", ""),
    )

    return Response({"message": "Speaker feedback submitted", "id": feedback.id}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_attendee_feedback(request):
    serializer = AttendeeFeedbackCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    speaker_request_id = data["speaker_request_id"]

    try:
        speaker_request = SpeakerRequest.objects.get(id=speaker_request_id)
    except SpeakerRequest.DoesNotExist:
        return Response({"error": "Speaker request not found"}, status=status.HTTP_404_NOT_FOUND)

    feedback = AttendeeFeedback.objects.create(
        speaker_request=speaker_request,
        speaker=speaker_request.speaker,
        submitted_by=request.user,
        speaker_experience=data.get("speaker_experience", ""),
        event_experience=data.get("event_experience", ""),
        speaker_rating=data.get("speaker_rating"),
        comments=data.get("comments", ""),
    )

    return Response({"message": "Attendee feedback submitted", "id": feedback.id}, status=status.HTTP_201_CREATED)
