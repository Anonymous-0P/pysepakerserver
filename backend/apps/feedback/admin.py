from django.contrib import admin
from .models import AttendeeFeedback, OrganizerFeedback, SpeakerFeedback


@admin.register(OrganizerFeedback)
class OrganizerFeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "speaker_request", "speaker", "submitted_by", "created_at")
    search_fields = ("speaker_request__event_title", "speaker__name", "submitted_by__username")
    list_filter = ("created_at",)


@admin.register(SpeakerFeedback)
class SpeakerFeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "speaker_request", "speaker", "submitted_by", "created_at")
    search_fields = ("speaker_request__event_title", "speaker__name", "submitted_by__username")
    list_filter = ("created_at",)


@admin.register(AttendeeFeedback)
class AttendeeFeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "speaker_request", "speaker", "submitted_by", "speaker_rating", "created_at")
    search_fields = ("speaker_request__event_title", "speaker__name", "submitted_by__username")
    list_filter = ("created_at",)
