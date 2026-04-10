from django.contrib import admin, messages
from django.contrib.auth.models import User
from django.db import transaction
from django.utils.html import format_html
from django.core.mail import send_mail
from django.conf import settings
from django.shortcuts import redirect

from django.http import HttpResponseRedirect  
from django.urls import path                  

from .models import SpeakerRequest
from .community_catalog import get_community_category



@admin.register(SpeakerRequest)
class SpeakerRequestAdmin(admin.ModelAdmin):

    # =========================
    # LIST PAGE
    # =========================
    list_display = (
        "event_title",
        "organizer",
        "organizer_name",
        "speaker",
        "city",
        "start_date",
        "status",
        "created_at",
    )

    list_filter = ("status", "created_at")
    search_fields = ("event_title", "speaker__name", "organizer__username")
    actions = [
        "delete_organizer_accounts",
        "delete_speaker_accounts",
    ]

    # =========================
    # DETAIL PAGE
    # =========================
    readonly_fields = (
        "token",
        "created_at",
    )

    fields = (
        "organizer",
        "organizer_name",
        "organizer_email",
        "speaker",
        "lecture",
        "lecture_language",
        "talk_format",
        "event_title",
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
        "duration_days",
        "status",
        "rejection_reason",
        "token",
        "created_at",
    )

    @admin.action(description="Delete organizers (accounts + all data)")
    def delete_organizer_accounts(self, request, queryset):
        organizer_ids = {req.organizer_id for req in queryset if req.organizer_id}
        deleted_users = 0
        missing_users = len([req for req in queryset if not req.organizer_id])

        with transaction.atomic():
            for user_id in organizer_ids:
                deleted, _ = User.objects.filter(id=user_id).delete()
                if deleted:
                    deleted_users += 1

        if deleted_users:
            messages.success(
                request,
                f"Deleted {deleted_users} organizer account(s) and all related data.",
            )
        if missing_users:
            messages.warning(
                request,
                f"{missing_users} request(s) had no linked organizer to delete.",
            )

    @admin.action(description="Delete speakers (accounts + all data)")
    def delete_speaker_accounts(self, request, queryset):
        speaker_user_ids = {
            req.speaker.user_id
            for req in queryset
            if req.speaker_id and req.speaker and req.speaker.user_id
        }
        deleted_users = 0
        missing_users = len(
            [
                req
                for req in queryset
                if not (req.speaker_id and req.speaker and req.speaker.user_id)
            ]
        )

        with transaction.atomic():
            for user_id in speaker_user_ids:
                deleted, _ = User.objects.filter(id=user_id).delete()
                if deleted:
                    deleted_users += 1

        if deleted_users:
            messages.success(
                request,
                f"Deleted {deleted_users} speaker account(s) and all related data.",
            )
        if missing_users:
            messages.warning(
                request,
                f"{missing_users} request(s) had no linked speaker to delete.",
            )

    # =========================
    # SEND EMAIL BUTTON
    # =========================
    def send_email_button(self, obj):
        if not obj or obj.status != "pending":
            return "—"

        return format_html(
            '<a class="button" href="{}">📧 Send Email to Speaker</a>',
            f"send-email/{obj.id}/",
        )

    send_email_button.short_description = "Email Speaker"

    # =========================
    # CUSTOM ADMIN URL
    # =========================
    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "send-email/<int:request_id>/",
                self.admin_site.admin_view(self.send_email),
                name="send-speaker-email",
            ),
        ]
        return custom_urls + urls

    # =========================
    # EMAIL LOGIC (REAL GMAIL)
    # =========================
    def send_email(self, request, request_id):
        speaker_request = SpeakerRequest.objects.get(id=request_id)

        speaker_user = speaker_request.speaker.user

        frontend_base = settings.FRONTEND_BASE_URL.rstrip("/")

        accept_url = (
            f"{frontend_base}/speaker-response/"
            f"{speaker_request.token}?action=accept"
        )

        reject_url = (
            f"{frontend_base}/speaker-response/"
            f"{speaker_request.token}?action=reject"
        )

        community_category = get_community_category(speaker_request.python_community)

        email_body = f"""
Hello {speaker_request.speaker.name},

You have received a Python speaker invitation. Below are the full details.

Organizer Username: {speaker_request.organizer.username}
Organizer Name: {speaker_request.organizer_name}
Organizer Email: {speaker_request.organizer_email}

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

Accept:
{accept_url}

Reject:
{reject_url}

— PySpeaker Team
"""

        send_mail(
            subject="Python Speaker Invitation",
            message=email_body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[speaker_user.email],
            fail_silently=False,
        )

        self.message_user(request, "✅ Email sent successfully")
        return redirect("../")
