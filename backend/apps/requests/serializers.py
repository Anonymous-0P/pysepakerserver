from rest_framework import serializers

from .models import SpeakerRequest
from apps.speakers.models import SpeakerProfile


HOST_TYPE_CHOICES = (
    ("university", "University"),
    ("college", "College"),
    ("nonprofit", "Nonprofit"),
    ("community", "Community Group"),
)


def _strip_values(attrs, fields):
    for field in fields:
        value = attrs.get(field)
        if isinstance(value, str):
            attrs[field] = value.strip()


class SpeakerRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = SpeakerRequest
        fields = "__all__"


class SpeakerRequestCreateSerializer(serializers.Serializer):
    speaker_id = serializers.PrimaryKeyRelatedField(
        source="speaker",
        queryset=SpeakerProfile.objects.filter(is_approved=True),
    )
    event_title = serializers.CharField()
    organizer_name = serializers.CharField()
    organizer_email = serializers.EmailField()
    lecture = serializers.CharField()
    lecture_language = serializers.CharField()
    talk_format = serializers.ChoiceField(
        choices=SpeakerRequest.TALK_FORMAT_CHOICES
    )
    description = serializers.CharField()
    audience_size = serializers.IntegerField(min_value=1)
    host_type = serializers.ChoiceField(choices=HOST_TYPE_CHOICES)
    host_name = serializers.CharField()
    current_location = serializers.CharField()
    python_community = serializers.CharField()
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    street_address = serializers.CharField()
    city = serializers.CharField()
    state = serializers.CharField(required=False, allow_blank=True)
    country = serializers.CharField()
    postal_code = serializers.CharField()
    contact_name = serializers.CharField()
    contact_email = serializers.EmailField()
    duration_days = serializers.IntegerField(required=False, min_value=1)
    reason = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        _strip_values(
            attrs,
            [
                "event_title",
                "organizer_name",
                "lecture",
                "lecture_language",
                "description",
                "host_name",
                "current_location",
                "python_community",
                "street_address",
                "city",
                "state",
                "country",
                "postal_code",
                "contact_name",
            ],
        )

        required_fields = [
            "event_title",
            "organizer_name",
            "organizer_email",
            "lecture",
            "lecture_language",
            "description",
            "host_type",
            "host_name",
            "current_location",
            "python_community",
            "start_date",
            "end_date",
            "street_address",
            "city",
            "country",
            "postal_code",
            "contact_name",
            "contact_email",
        ]
        missing = [field for field in required_fields if not attrs.get(field)]
        if missing:
            raise serializers.ValidationError(
                {"fields": f"Missing required fields: {', '.join(missing)}"}
            )

        start_date = attrs.get("start_date")
        end_date = attrs.get("end_date")
        if end_date < start_date:
            raise serializers.ValidationError(
                {"end_date": "End date must be on or after start date."}
            )
        duration_days = (end_date - start_date).days + 1
        attrs["duration_days"] = max(1, duration_days)

        if not attrs.get("reason"):
            attrs["reason"] = attrs.get("description", "")

        return attrs


class SpeakerRequestUpdateSerializer(serializers.Serializer):
    event_title = serializers.CharField(required=False, allow_blank=True)
    reason = serializers.CharField(required=False, allow_blank=True)
    duration_days = serializers.IntegerField(required=False, min_value=1)
    organizer_name = serializers.CharField(required=False, allow_blank=True)
    organizer_email = serializers.EmailField(required=False, allow_blank=True)
    lecture = serializers.CharField(required=False, allow_blank=True)
    lecture_language = serializers.CharField(required=False, allow_blank=True)
    talk_format = serializers.ChoiceField(
        choices=SpeakerRequest.TALK_FORMAT_CHOICES, required=False
    )
    description = serializers.CharField(required=False, allow_blank=True)
    audience_size = serializers.IntegerField(required=False, min_value=1)
    host_type = serializers.ChoiceField(choices=HOST_TYPE_CHOICES, required=False)
    host_name = serializers.CharField(required=False, allow_blank=True)
    current_location = serializers.CharField(required=False, allow_blank=True)
    python_community = serializers.CharField(required=False, allow_blank=True)
    start_date = serializers.DateField(required=False)
    end_date = serializers.DateField(required=False)
    street_address = serializers.CharField(required=False, allow_blank=True)
    city = serializers.CharField(required=False, allow_blank=True)
    state = serializers.CharField(required=False, allow_blank=True)
    country = serializers.CharField(required=False, allow_blank=True)
    postal_code = serializers.CharField(required=False, allow_blank=True)
    contact_name = serializers.CharField(required=False, allow_blank=True)
    contact_email = serializers.EmailField(required=False, allow_blank=True)

    def validate(self, attrs):
        _strip_values(
            attrs,
            [
                "event_title",
                "reason",
                "organizer_name",
                "lecture",
                "lecture_language",
                "description",
                "host_name",
                "current_location",
                "python_community",
                "street_address",
                "city",
                "state",
                "country",
                "postal_code",
                "contact_name",
            ],
        )

        required_if_present = {
            "event_title",
            "organizer_name",
            "organizer_email",
            "lecture",
            "lecture_language",
            "description",
            "host_type",
            "host_name",
            "current_location",
            "python_community",
            "street_address",
            "city",
            "country",
            "postal_code",
            "contact_name",
            "contact_email",
        }
        for field in required_if_present:
            if field in attrs and not attrs[field]:
                raise serializers.ValidationError(
                    {field: "This field cannot be blank."}
                )

        if self.instance:
            start_date = attrs.get("start_date", self.instance.start_date)
            end_date = attrs.get("end_date", self.instance.end_date)
        else:
            start_date = attrs.get("start_date")
            end_date = attrs.get("end_date")

        if start_date and end_date:
            if end_date < start_date:
                raise serializers.ValidationError(
                    {"end_date": "End date must be on or after start date."}
                )
            if "start_date" in attrs or "end_date" in attrs:
                attrs["duration_days"] = max(1, (end_date - start_date).days + 1)

        return attrs
