from django.urls import path

from .views import list_speakers, speaker_detail, become_speaker
from .employee_views import (
    list_submissions,
    approve_submission,
    reject_submission,
    submit_review,
)

from .admin_workflow_views import (
    admin_list_submissions,
    admin_approve_submission,
    admin_reject_submission,
)

urlpatterns = [
    # =========================
    # PUBLIC SPEAKERS
    # =========================
    path("list/", list_speakers, name="speaker-list"),
    path("<int:id>/", speaker_detail, name="speaker-detail"),

    # =========================
    # BECOME SPEAKER
    # =========================
    path("become/", become_speaker, name="become-speaker"),

    # =========================
    # EMPLOYEE REVIEW PANEL
    # =========================
    path("employee/submissions/", list_submissions, name="employee-submissions"),
    path("employee/submissions/<int:id>/approve/", approve_submission, name="employee-approve"),
    path("employee/submissions/<int:id>/reject/", reject_submission, name="employee-reject"),
    path("employee/submissions/<int:id>/review/", submit_review, name="employee-review"),

    # =========================
    # ADMIN FINAL WORKFLOW
    # =========================
    path("admin/submissions/", admin_list_submissions, name="admin-submissions"),
    path("admin/submissions/<int:id>/approve/", admin_approve_submission, name="admin-approve"),
    path("admin/submissions/<int:id>/reject/", admin_reject_submission, name="admin-reject"),
]
