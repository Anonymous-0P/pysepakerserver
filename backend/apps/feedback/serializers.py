from rest_framework import serializers


class ListOrCSVField(serializers.ListField):
    def to_internal_value(self, data):
        if isinstance(data, str):
            data = [item.strip() for item in data.split(",") if item.strip()]
        return super().to_internal_value(data)


class OrganizerFeedbackCreateSerializer(serializers.Serializer):
    speaker_request_id = serializers.IntegerField()
    overall_rating = serializers.IntegerField(min_value=1, max_value=5)
    content_relevance_rating = serializers.IntegerField(min_value=1, max_value=5)
    delivery_clarity_rating = serializers.IntegerField(min_value=1, max_value=5)
    time_management_score = serializers.IntegerField(min_value=0, max_value=10)
    audience_engagement = serializers.BooleanField()
    engagement_methods = ListOrCSVField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
    )
    invite_again = serializers.BooleanField()
    session_descriptor = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=120,
    )
    overall_performance = serializers.CharField(required=False, allow_blank=True)
    comments = serializers.CharField(required=False, allow_blank=True)

    def validate_engagement_methods(self, value):
        cleaned = [item.strip() for item in value if str(item).strip()]
        return cleaned


class SpeakerFeedbackCreateSerializer(serializers.Serializer):
    speaker_request_id = serializers.IntegerField()
    organizer_support_rating = serializers.IntegerField(min_value=1, max_value=5)
    communication_clarity_rating = serializers.IntegerField(min_value=1, max_value=5)
    schedule_rating = serializers.IntegerField(min_value=1, max_value=5)
    host_coordination_rating = serializers.IntegerField(min_value=1, max_value=5)
    venue_ready = serializers.BooleanField()
    venue_issues = ListOrCSVField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
    )
    highlight_tags = ListOrCSVField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
    )
    speak_again = serializers.BooleanField()
    host_experience = serializers.CharField(required=False, allow_blank=True)
    organizer_experience = serializers.CharField(required=False, allow_blank=True)
    institute_experience = serializers.CharField(required=False, allow_blank=True)
    comments = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        venue_ready = attrs.get("venue_ready")
        venue_issues = attrs.get("venue_issues", [])
        if venue_ready is False and not venue_issues:
            raise serializers.ValidationError(
                {"venue_issues": "Please list at least one venue issue."}
            )
        return attrs

    def validate_venue_issues(self, value):
        cleaned = [item.strip() for item in value if str(item).strip()]
        return cleaned

    def validate_highlight_tags(self, value):
        cleaned = [item.strip() for item in value if str(item).strip()]
        return cleaned


class AttendeeFeedbackCreateSerializer(serializers.Serializer):
    speaker_request_id = serializers.IntegerField()
    speaker_rating = serializers.IntegerField(
        required=False,
        allow_null=True,
        min_value=1,
        max_value=5,
    )
    speaker_experience = serializers.CharField(required=False, allow_blank=True)
    event_experience = serializers.CharField(required=False, allow_blank=True)
    comments = serializers.CharField(required=False, allow_blank=True)
