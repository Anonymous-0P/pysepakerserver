from django.urls import path
from .views import (
    create_speaker_request,
    respond_to_request,
    speaker_requests,
    organizer_requests,
    update_organizer_proposal,
    public_request_stats,
)

urlpatterns = [
    # Client -> create request
    path("create/", create_speaker_request, name="create-speaker-request"),

    # Speaker -> accept / reject (via frontend)
    path("respond/<uuid:token>/", respond_to_request, name="respond-to-request"),

    # Speaker -> dashboard data
    path("speaker/", speaker_requests, name="speaker-requests"),

    # Organizer -> dashboard data
    path("organizer/", organizer_requests, name="organizer-requests"),

    # Organizer -> modify proposal
    path("organizer/update/<int:request_id>/", update_organizer_proposal, name="update-organizer-proposal"),

    # Public stats for homepage
    path("public-stats/", public_request_stats, name="public-request-stats"),

]
