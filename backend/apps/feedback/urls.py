from django.urls import path
from .views import (
    create_organizer_feedback,
    create_speaker_feedback,
    create_attendee_feedback,
)

urlpatterns = [
    path("organizer/", create_organizer_feedback, name="organizer-feedback"),
    path("speaker/", create_speaker_feedback, name="speaker-feedback"),
    path("attendee/", create_attendee_feedback, name="attendee-feedback"),
]
