from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone

from .models import BecomeSpeakerSubmission, ReviewerAssignment, ReviewerEvaluation
from .serializers import ReviewReasonSerializer, ReviewerEvaluationCreateSerializer
from apps.users.permissions import IsEmployee


# =========================
# LIST SUBMISSIONS (FULL DATA SAFE)
# =========================
@api_view(["GET"])
@permission_classes([IsEmployee])
def list_submissions(request):

    assignments = ReviewerAssignment.objects.select_related("submission").filter(
        reviewer=request.user,
    ).exclude(submission__status__in=["admin_approved", "rejected"])

    return Response([
        {
            "id": a.submission.id,
            "name": a.submission.name,
            "email": a.submission.email,
            "title": a.submission.title,
            "first_name": a.submission.first_name,
            "middle_name": a.submission.middle_name,
            "last_name": a.submission.last_name,
            "personal_url": a.submission.personal_url,
            "mobile_phone": a.submission.mobile_phone,
            "employer": a.submission.employer,
            "bio": a.submission.bio,
            "python_expertise": a.submission.python_expertise,
            "primary_specialty": a.submission.primary_specialty,
            "secondary_specialty": a.submission.secondary_specialty,
            "experience_years": a.submission.experience_years,
            "headline": a.submission.headline,
            "city": a.submission.city,
            "state": a.submission.state,
            "country": a.submission.country,
            "postal_code": a.submission.postal_code,
            "linkedin_url": a.submission.linkedin_url,
            "github_url": a.submission.github_url,
            "lecture_video_url": a.submission.lecture_video_url,
            "talk_slides_url": a.submission.talk_slides_url,
            "additional_video_url": a.submission.additional_video_url,
            "available_lectures": a.submission.available_lectures,
            "is_community_member": a.submission.is_community_member,
            "community_name": a.submission.community_name,
            "python_communities": a.submission.python_communities,
            "python_package_contributions": a.submission.python_package_contributions,
            "mentorship_experience": a.submission.mentorship_experience,
            "mentorship_details": a.submission.mentorship_details,
            "is_psf_member": a.submission.is_psf_member,
            "is_psf_board_member": a.submission.is_psf_board_member,
            "is_psf_fellow": a.submission.is_psf_fellow,
            "is_psf_community_award_winner": a.submission.is_psf_community_award_winner,
            "psf_contribution_type": a.submission.psf_contribution_type,
            "status": a.submission.status,
            "assignment_status": a.status,
        }
        for a in assignments
    ])


def _create_legacy_review(submission, reviewer, decision, notes=""):
    evaluation, _ = ReviewerEvaluation.objects.update_or_create(
        submission=submission,
        reviewer=reviewer,
        defaults={
            "profile_completeness": "pass",
            "python_expertise": "moderate",
            "technical_experience": "moderate",
            "speaking_capability": "moderate",
            "community_involvement": "moderate",
            "topic_quality": "moderate",
            "professionalism": "pass",
            "overall_decision": decision,
            "confidence": "medium",
            "notes": notes or "Legacy quick review (no structured form).",
        },
    )

    assignment, _ = ReviewerAssignment.objects.get_or_create(
        submission=submission,
        reviewer=reviewer,
    )
    assignment.status = "completed"
    assignment.completed_at = timezone.now()
    assignment.save(update_fields=["status", "completed_at"])

    submission.recompute_review_status()
    return evaluation


# =========================
# APPROVE
# =========================
@api_view(["POST"])
@permission_classes([IsEmployee])
def approve_submission(request, id):
    try:
        s = BecomeSpeakerSubmission.objects.get(id=id)
    except BecomeSpeakerSubmission.DoesNotExist:
        return Response({"error": "Submission not found."}, status=404)

    serializer = ReviewReasonSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=400,
        )

    reason = serializer.validated_data["reason"]

    _create_legacy_review(s, request.user, "approve", reason)

    return Response({"message": "Submission approved"})


# =========================
# REJECT
# =========================
@api_view(["POST"])
@permission_classes([IsEmployee])
def reject_submission(request, id):
    try:
        s = BecomeSpeakerSubmission.objects.get(id=id)
    except BecomeSpeakerSubmission.DoesNotExist:
        return Response({"error": "Submission not found."}, status=404)

    serializer = ReviewReasonSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=400,
        )

    reason = serializer.validated_data["reason"]

    _create_legacy_review(s, request.user, "reject", reason)

    return Response({"message": "Submission rejected"})


# =========================
# STRUCTURED REVIEW SUBMIT
# =========================
@api_view(["POST"])
@permission_classes([IsEmployee])
def submit_review(request, id):
    try:
        submission = BecomeSpeakerSubmission.objects.get(id=id)
    except BecomeSpeakerSubmission.DoesNotExist:
        return Response({"error": "Submission not found."}, status=404)

    if submission.status in {"admin_approved", "rejected"}:
        return Response({"error": "Submission is closed."}, status=400)

    try:
        assignment = ReviewerAssignment.objects.get(
            submission=submission,
            reviewer=request.user,
        )
    except ReviewerAssignment.DoesNotExist:
        return Response({"error": "You are not assigned to this submission."}, status=403)

    if assignment.status == "completed":
        return Response({"error": "Review already submitted."}, status=400)

    serializer = ReviewerEvaluationCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"error": "Validation failed", "details": serializer.errors},
            status=400,
        )

    ReviewerEvaluation.objects.update_or_create(
        submission=submission,
        reviewer=request.user,
        defaults={
            "profile_completeness": serializer.validated_data.get("profile_completeness"),
            "python_expertise": serializer.validated_data.get("python_expertise"),
            "technical_experience": serializer.validated_data.get("technical_experience"),
            "speaking_capability": serializer.validated_data.get("speaking_capability"),
            "community_involvement": serializer.validated_data.get("community_involvement"),
            "topic_quality": serializer.validated_data.get("topic_quality"),
            "professionalism": serializer.validated_data.get("professionalism"),
            "overall_decision": serializer.validated_data.get("overall_decision"),
            "confidence": serializer.validated_data.get("confidence"),
            "notes": serializer.validated_data.get("notes", ""),
        },
    )

    assignment.status = "completed"
    assignment.completed_at = timezone.now()
    assignment.save(update_fields=["status", "completed_at"])

    submission.recompute_review_status()

    return Response({"message": "Review submitted", "status": submission.status})
