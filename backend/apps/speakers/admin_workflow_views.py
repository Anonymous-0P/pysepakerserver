from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone

from .models import BecomeSpeakerSubmission, SpeakerProfile
from apps.users.permissions import IsAdmin


# =========================
# LIST EMPLOYEE APPROVED
# =========================
@api_view(["GET"])
@permission_classes([IsAdmin])
def admin_list_submissions(request):

    data = BecomeSpeakerSubmission.objects.filter(
        status__in=["ready_for_admin", "needs_more_review", "employee_approved"]
    )

    return Response([
        {
            "id": s.id,
            "name": s.name,
            "email": s.email,
            "experience": s.experience_years,
            "status": s.status,
            "review_approvals": s.review_approvals,
            "review_rejections": s.review_rejections,
            "review_needs_review": s.review_needs_review,
            "review_completed_count": s.review_completed_count,
        }
        for s in data
    ])


# =========================
# FINAL APPROVE
# =========================
@api_view(["POST"])
@permission_classes([IsAdmin])
def admin_approve_submission(request, id):
    try:
        s = BecomeSpeakerSubmission.objects.get(id=id)
    except BecomeSpeakerSubmission.DoesNotExist:
        return Response({"error": "Submission not found."}, status=404)

    if s.status == "admin_approved":
        return Response({"error": "Submission already approved."}, status=400)
    if s.status == "rejected":
        return Response({"error": "Submission has been rejected."}, status=400)

    SpeakerProfile.objects.get_or_create(
        user=s.user,
        defaults={
            "name": s.name,
            "email": s.email,
            "bio": s.bio,
            "python_expertise": s.python_expertise,
            "experience_years": s.experience_years,
            "country": "Not set",
        },
    )

    s.status = "admin_approved"
    s.admin_reviewed_at = timezone.now()
    s.save()

    return Response({"message": "Speaker approved and created"})


# =========================
# FINAL REJECT
# =========================
@api_view(["POST"])
@permission_classes([IsAdmin])
def admin_reject_submission(request, id):
    try:
        s = BecomeSpeakerSubmission.objects.get(id=id)
    except BecomeSpeakerSubmission.DoesNotExist:
        return Response({"error": "Submission not found."}, status=404)

    if s.status == "admin_approved":
        return Response({"error": "Approved submissions cannot be rejected."}, status=400)
    if s.status == "rejected":
        return Response({"error": "Submission already rejected."}, status=400)

    s.status = "rejected"
    s.admin_reviewed_at = timezone.now()
    s.save()

    return Response({"message": "Submission rejected by admin"})
