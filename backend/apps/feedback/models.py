from django.db import models
from django.contrib.auth.models import User
from apps.requests.models import SpeakerRequest
from apps.speakers.models import SpeakerProfile


class BaseFeedback(models.Model):
    speaker_request = models.ForeignKey(
        SpeakerRequest,
        on_delete=models.CASCADE,
        related_name="%(class)s_feedback",
    )
    speaker = models.ForeignKey(
        SpeakerProfile,
        on_delete=models.CASCADE,
        related_name="%(class)s_feedback",
    )
    submitted_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="%(class)s_submissions",
    )
    comments = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class OrganizerFeedback(BaseFeedback):
    overall_performance = models.TextField(blank=True, default="")
    overall_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    content_relevance_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    delivery_clarity_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    time_management_score = models.PositiveSmallIntegerField(null=True, blank=True)
    audience_engagement = models.BooleanField(null=True, blank=True)
    engagement_methods = models.JSONField(default=list, blank=True)
    invite_again = models.BooleanField(null=True, blank=True)
    session_descriptor = models.CharField(max_length=120, blank=True, default="")

    def __str__(self):
        return f"OrganizerFeedback #{self.id}"


class SpeakerFeedback(BaseFeedback):
    host_experience = models.TextField(blank=True, default="")
    organizer_experience = models.TextField(blank=True, default="")
    institute_experience = models.TextField(blank=True, default="")
    organizer_support_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    communication_clarity_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    venue_ready = models.BooleanField(null=True, blank=True)
    venue_issues = models.JSONField(default=list, blank=True)
    schedule_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    host_coordination_rating = models.PositiveSmallIntegerField(null=True, blank=True)
    speak_again = models.BooleanField(null=True, blank=True)
    highlight_tags = models.JSONField(default=list, blank=True)

    def __str__(self):
        return f"SpeakerFeedback #{self.id}"


class AttendeeFeedback(BaseFeedback):
    speaker_experience = models.TextField(blank=True, default="")
    event_experience = models.TextField(blank=True, default="")
    speaker_rating = models.PositiveSmallIntegerField(null=True, blank=True)

    def __str__(self):
        return f"AttendeeFeedback #{self.id}"
