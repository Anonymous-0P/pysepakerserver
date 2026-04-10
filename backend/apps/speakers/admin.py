from django.contrib import admin, messages
from django.contrib.auth.models import User
from django.utils.html import format_html
from django.utils.timesince import timesince
from django.urls import path
from django.shortcuts import redirect
from django.utils import timezone
from django.db import transaction

from .models import SpeakerProfile, BecomeSpeakerSubmission, ReviewerEvaluation


# =========================
# SPEAKER PROFILE ADMIN
# =========================
@admin.register(SpeakerProfile)
class SpeakerProfileAdmin(admin.ModelAdmin):

    def image_preview(self, obj):
        if obj.profile_image:
            return format_html(
                '<img src="{}" width="40" style="border-radius:50%;" />',
                obj.profile_image.url
            )
        return "-"

    image_preview.short_description = "Image"

    def activity(self, obj):
        if obj.updated_at:
            return f"Updated {timesince(obj.updated_at)} ago"
        return "Recently created"

    activity.short_description = "Activity"

    list_display = (
        "image_preview",
        "name",
        "headline",
        "country",
        "user",
        "is_approved",
        "activity",
    )

    list_filter = ("country", "is_approved")
    search_fields = ("name", "headline", "affiliation", "user__username", "country")
    actions = ["delete_accounts_and_speakers"]

    @admin.action(description="Delete selected speakers + user accounts")
    def delete_accounts_and_speakers(self, request, queryset):
        user_ids = {profile.user_id for profile in queryset if profile.user_id}
        deleted_users = 0
        missing_users = len([profile for profile in queryset if not profile.user_id])

        with transaction.atomic():
            for user_id in user_ids:
                deleted, _ = User.objects.filter(id=user_id).delete()
                if deleted:
                    deleted_users += 1

        if deleted_users:
            messages.success(
                request,
                f"Deleted {deleted_users} user account(s) and all related data.",
            )
        if missing_users:
            messages.warning(
                request,
                f"{missing_users} speaker profile(s) had no linked user to delete.",
            )


# =========================
# BECOME SPEAKER SUBMISSIONS
# =========================
@admin.register(BecomeSpeakerSubmission)
class BecomeSpeakerSubmissionAdmin(admin.ModelAdmin):

    def actions_column(self, obj):
        if obj.status not in {"ready_for_admin", "needs_more_review", "employee_approved"}:
            return format_html(
                '<span style="color:#8898aa;">Awaiting reviews</span>'
            )
        return format_html(
            '<a class="button" href="approve/{}/">Approve</a>&nbsp;'
            '<a class="button" href="reject/{}/">Reject</a>',
            obj.id,
            obj.id
        )

    actions_column.short_description = "Actions"

    list_display = (
        "name",
        "email",
        "primary_specialty",
        "country",
        "status",
        "review_approvals",
        "review_rejections",
        "review_needs_review",
        "review_completed_count",
        "created_at",
        "actions_column",
    )

    list_filter = ("status",)
    search_fields = ("name", "email", "primary_specialty", "country")
    actions = ["delete_accounts_and_submissions"]

    class ReviewerEvaluationInline(admin.TabularInline):
        model = ReviewerEvaluation
        fields = ("reviewer", "overall_decision", "confidence", "notes", "created_at")
        readonly_fields = ("reviewer", "overall_decision", "confidence", "notes", "created_at")
        extra = 0

    inlines = [ReviewerEvaluationInline]

    @admin.action(description="Delete selected submissions + user accounts")
    def delete_accounts_and_submissions(self, request, queryset):
        user_ids = {submission.user_id for submission in queryset if submission.user_id}
        deleted_users = 0
        missing_users = len([submission for submission in queryset if not submission.user_id])

        with transaction.atomic():
            for user_id in user_ids:
                deleted, _ = User.objects.filter(id=user_id).delete()
                if deleted:
                    deleted_users += 1

        if deleted_users:
            messages.success(
                request,
                f"Deleted {deleted_users} user account(s) and all related data.",
            )
        if missing_users:
            messages.warning(
                request,
                f"{missing_users} submission(s) had no linked user to delete.",
            )

    def get_urls(self):
        urls = super().get_urls()

        custom = [
            path("approve/<int:id>/", self.admin_site.admin_view(self.approve_view)),
            path("reject/<int:id>/", self.admin_site.admin_view(self.reject_view)),
        ]

        return custom + urls

    # ✅ SAFE APPROVE
    def approve_view(self, request, id):
        s = BecomeSpeakerSubmission.objects.get(id=id)

        if s.status not in {"ready_for_admin", "needs_more_review", "employee_approved"}:
            messages.warning(request, "Submission is not ready for admin approval.")
            return redirect("../")

        profile, created = SpeakerProfile.objects.get_or_create(
            user=s.user,
            defaults={
                "name": s.name,
                "email": s.email,
                "bio": s.bio,
                "python_expertise": s.python_expertise,
                "experience_years": s.experience_years,
                "country": s.country or "Not set",
                "city": s.city,
                "headline": s.headline,
                "affiliation": s.employer,
                "available_lectures": s.available_lectures,
                "linkedin_url": s.linkedin_url,
                "github_url": s.github_url,
                "video_1": s.lecture_video_url,
                "video_2": s.talk_slides_url,
                "video_3": s.additional_video_url,
                "profile_image": s.profile_image,
            },
        )

        # mark approved
        profile.is_approved = True
        if s.profile_image:
            profile.profile_image = s.profile_image
        profile.save()

        s.status = "admin_approved"
        s.admin_reviewed_at = timezone.now()
        s.save()

        return redirect("../")

    # ✅ REJECT
    def reject_view(self, request, id):
        s = BecomeSpeakerSubmission.objects.get(id=id)

        if s.status not in {"ready_for_admin", "needs_more_review", "employee_approved"}:
            messages.warning(request, "Submission is not ready for admin rejection.")
            return redirect("../")

        s.status = "rejected"
        s.admin_reviewed_at = timezone.now()
        s.save()

        return redirect("../")
