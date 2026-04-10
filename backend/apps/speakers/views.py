from django.conf import settings
from django.views.decorators.cache import cache_page
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import (
    SpeakerProfile,
    BecomeSpeakerSubmission,
    ReviewerAssignment,
)
from .serializers import (
    SpeakerListSerializer,
    SpeakerProfileSerializer,
    BecomeSpeakerSubmissionCreateSerializer,
)
from apps.users.permissions import IsSpeaker
from apps.users.models import UserProfile


# ==============================
# LIST APPROVED SPEAKERS
# ==============================
@cache_page(settings.PUBLIC_API_CACHE_SECONDS)
@api_view(["GET"])
@permission_classes([AllowAny])
def list_speakers(request):
    speakers = SpeakerProfile.objects.filter(is_approved=True)
    serializer = SpeakerListSerializer(
        speakers, many=True, context={"request": request}
    )
    return Response(serializer.data)


# ==============================
# SPEAKER DETAIL
# ==============================
@api_view(["GET"])
@permission_classes([AllowAny])
def speaker_detail(request, id):
    try:
        speaker = SpeakerProfile.objects.get(id=id, is_approved=True)
        serializer = SpeakerProfileSerializer(
            speaker, context={"request": request}
        )
        return Response(serializer.data)
    except SpeakerProfile.DoesNotExist:
        return Response(
            {"error": "Speaker not found"},
            status=status.HTTP_404_NOT_FOUND,
        )


# ==============================
# BECOME SPEAKER (NOW SUBMISSION)
# ==============================
@api_view(["POST"])
@permission_classes([IsAuthenticated, IsSpeaker])
def become_speaker(request):
    serializer = BecomeSpeakerSubmissionCreateSerializer(
        data=request.data,
        context={"request": request},
    )
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data
    email = request.user.email or data.get("email") or ""

    submission = BecomeSpeakerSubmission.objects.create(
        user=request.user,
        name=data.get("name"),
        email=email,
        bio=data.get("bio"),
        python_expertise=data.get("python_expertise") or "Python",
        experience_years=data.get("experience_years"),
        title=data.get("title", ""),
        first_name=data.get("first_name", ""),
        middle_name=data.get("middle_name", ""),
        last_name=data.get("last_name", ""),
        personal_url=data.get("personal_url"),
        mobile_phone=data.get("mobile_phone", ""),
        employer=data.get("employer", ""),
        city=data.get("city", ""),
        state=data.get("state", ""),
        country=data.get("country", ""),
        postal_code=data.get("postal_code", ""),
        headline=data.get("headline", ""),
        profile_image_url=data.get("profile_image_url"),
        profile_image=data.get("profile_image"),
        primary_specialty=data.get("primary_specialty", ""),
        secondary_specialty=data.get("secondary_specialty", ""),
        linkedin_url=data.get("linkedin_url"),
        github_url=data.get("github_url"),
        lecture_video_url=data.get("lecture_video_url"),
        talk_slides_url=data.get("talk_slides_url"),
        additional_video_url=data.get("additional_video_url"),
        available_lectures=data.get("available_lectures", []),
        is_community_member=data.get("is_community_member", ""),
        community_name=data.get("community_name", ""),
        python_communities=data.get("python_communities", ""),
        python_package_contributions=data.get("python_package_contributions", ""),
        is_psf_member=data.get("is_psf_member", ""),
        is_psf_board_member=data.get("is_psf_board_member", ""),
        is_psf_fellow=data.get("is_psf_fellow", ""),
        is_psf_community_award_winner=data.get("is_psf_community_award_winner", ""),
        psf_contribution_type=data.get("psf_contribution_type", ""),
        mentorship_experience=data.get("mentorship_experience", ""),
        mentorship_details=data.get("mentorship_details", ""),
    )

    employees = (
        UserProfile.objects.filter(role="employee")
        .select_related("user")
        .order_by("id")
    )
    reviewers = [profile.user for profile in employees[:4]]

    for reviewer in reviewers:
        ReviewerAssignment.objects.get_or_create(
            submission=submission,
            reviewer=reviewer,
        )

    if reviewers:
        submission.status = "under_review"
        submission.save(update_fields=["status"])

    return Response(
        {
            "message": "Submission sent for employee review",
            "id": submission.id,
        },
        status=status.HTTP_201_CREATED,
    )
