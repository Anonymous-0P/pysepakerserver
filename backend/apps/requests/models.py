import uuid
from django.db import models
from django.contrib.auth.models import User
from apps.speakers.models import SpeakerProfile


class SpeakerRequest(models.Model):
    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
    )
    TALK_FORMAT_CHOICES = (
        ("in_person", "In person"),
        ("virtual", "Virtual"),
    )

    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)

    organizer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="speaker_requests",
    )

    speaker = models.ForeignKey(
        SpeakerProfile,
        on_delete=models.CASCADE,
        related_name="requests",
    )

    # 🔹 ADMIN CAN OVERRIDE EMAIL HERE
    speaker_email = models.EmailField(
        blank=True,
        null=True,
        help_text="Optional: override speaker email before sending request"
    )

    event_title = models.CharField(max_length=255)
    reason = models.TextField()
    duration_days = models.PositiveIntegerField()
    organizer_name = models.CharField(max_length=200, blank=True, default="")
    organizer_email = models.EmailField(blank=True, null=True)

    lecture = models.CharField(max_length=200, blank=True, default="")
    lecture_language = models.CharField(max_length=80, blank=True, default="")
    talk_format = models.CharField(
        max_length=20,
        choices=TALK_FORMAT_CHOICES,
        default="in_person",
    )
    description = models.TextField(blank=True, default="")
    audience_size = models.PositiveIntegerField(blank=True, null=True)
    seating_capacity = models.PositiveIntegerField(blank=True, null=True)
    host_type = models.CharField(max_length=120, blank=True, default="")
    host_name = models.CharField(max_length=200, blank=True, default="")
    current_location = models.CharField(max_length=120, blank=True, default="")
    python_community = models.CharField(max_length=120, blank=True, default="")
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    street_address = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=120, blank=True, default="")
    state = models.CharField(max_length=120, blank=True, default="")
    country = models.CharField(max_length=120, blank=True, default="")
    postal_code = models.CharField(max_length=40, blank=True, default="")
    contact_name = models.CharField(max_length=200, blank=True, default="")
    contact_email = models.EmailField(blank=True, null=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    rejection_reason = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.event_title} ({self.status})"
