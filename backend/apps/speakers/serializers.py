import ipaddress
import json
from urllib.parse import urlparse

from rest_framework import serializers

from .models import (
    SpeakerProfile,
    BecomeSpeakerSubmission,
    PSF_CONTRIBUTION_CHOICES,
    ReviewerEvaluation,
)


def _build_profile_image_url(obj, request):
    if not obj.profile_image:
        return ""
    if request:
        return request.build_absolute_uri(obj.profile_image.url)
    return obj.profile_image.url


class SpeakerListSerializer(serializers.ModelSerializer):
    profile_image_url = serializers.SerializerMethodField()

    class Meta:
        model = SpeakerProfile
        fields = [
            "id",
            "name",
            "bio",
            "python_expertise",
            "experience_years",
            "country",
            "city",
            "profile_image_url",
        ]

    def get_profile_image_url(self, obj):
        return _build_profile_image_url(obj, self.context.get("request"))


class SpeakerProfileSerializer(serializers.ModelSerializer):
    profile_image_url = serializers.SerializerMethodField()

    class Meta:
        model = SpeakerProfile
        fields = [
            "id",
            "name",
            "email",
            "headline",
            "affiliation",
            "city",
            "profile_image_url",
            "country",
            "bio",
            "python_expertise",
            "experience_years",
            "available_lectures",
            "linkedin_url",
            "github_url",
            "video_1",
            "video_2",
            "video_3",
            "is_approved",
        ]
        read_only_fields = ["email", "is_approved"]

    def get_profile_image_url(self, obj):
        return _build_profile_image_url(obj, self.context.get("request"))

    def validate_available_lectures(self, value):
        return _normalize_available_lectures(value)


def _is_private_hostname(hostname):
    if not hostname:
        return True

    lowered = hostname.lower()
    if lowered in {"localhost"} or lowered.endswith(".local"):
        return True

    try:
        ip = ipaddress.ip_address(lowered)
    except ValueError:
        return "." not in lowered

    return (
        ip.is_private
        or ip.is_loopback
        or ip.is_reserved
        or ip.is_link_local
        or ip.is_multicast
    )


def _validate_public_url(value, field_label):
    if not value:
        return value
    if isinstance(value, str):
        value = value.strip()

    try:
        parsed = urlparse(value)
    except ValueError as exc:
        raise serializers.ValidationError(f"{field_label} must be a valid URL.") from exc

    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise serializers.ValidationError(f"{field_label} must be a valid http(s) URL.")

    if _is_private_hostname(parsed.hostname):
        raise serializers.ValidationError(f"{field_label} must be a public URL.")

    return value


def _normalize_available_lectures(value):
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except json.JSONDecodeError as exc:
            raise serializers.ValidationError(
                "available_lectures must be valid JSON."
            ) from exc

    if not isinstance(value, list):
        raise serializers.ValidationError("available_lectures must be a list.")

    cleaned = []
    for item in value:
        if isinstance(item, str):
            title = item.strip()
            if not title:
                continue
            cleaned.append({"title": title, "description": ""})
            continue

        if not isinstance(item, dict):
            raise serializers.ValidationError(
                "Each lecture must be an object with title/description keys."
            )

        title = str(item.get("title", "")).strip()
        if not title:
            continue

        description = str(item.get("description", "")).strip()
        abstract = str(item.get("abstract", "")).strip()
        duration = str(item.get("duration", "")).strip()
        outline = str(item.get("outline", "")).strip()

        if not description:
            pieces = [part for part in [abstract, duration, outline] if part]
            if pieces:
                description = " ".join(pieces)

        lecture_entry = {
            "title": title,
            "description": description,
        }
        if duration:
            lecture_entry["duration"] = duration
        if outline:
            lecture_entry["outline"] = outline
        if abstract:
            lecture_entry["abstract"] = abstract

        cleaned.append(lecture_entry)

    if not cleaned:
        raise serializers.ValidationError("At least one lecture is required.")

    return cleaned


class BecomeSpeakerSubmissionCreateSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=False, allow_blank=True)
    available_lectures = serializers.JSONField()
    profile_image = serializers.ImageField(required=False, allow_null=True)
    profile_image_url = serializers.URLField(required=False, allow_blank=True, allow_null=True)
    video_1 = serializers.URLField(required=False, allow_blank=True, write_only=True)
    video_2 = serializers.URLField(required=False, allow_blank=True, write_only=True)
    video_3 = serializers.URLField(required=False, allow_blank=True, write_only=True)
    affiliation = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = BecomeSpeakerSubmission
        fields = [
            "name",
            "email",
            "bio",
            "python_expertise",
            "experience_years",
            "title",
            "first_name",
            "middle_name",
            "last_name",
            "personal_url",
            "mobile_phone",
            "employer",
            "city",
            "state",
            "country",
            "postal_code",
            "headline",
            "profile_image_url",
            "profile_image",
            "primary_specialty",
            "secondary_specialty",
            "linkedin_url",
            "github_url",
            "lecture_video_url",
            "talk_slides_url",
            "additional_video_url",
            "available_lectures",
            "is_community_member",
            "community_name",
            "python_communities",
            "python_package_contributions",
            "is_psf_member",
            "is_psf_board_member",
            "is_psf_fellow",
            "is_psf_community_award_winner",
            "psf_contribution_type",
            "mentorship_experience",
            "mentorship_details",
            "video_1",
            "video_2",
            "video_3",
            "affiliation",
        ]

    def validate_available_lectures(self, value):
        return _normalize_available_lectures(value)

    def validate_profile_image(self, value):
        if not value:
            return value

        max_size_mb = 5
        if value.size > max_size_mb * 1024 * 1024:
            raise serializers.ValidationError(
                f"Profile image must be <= {max_size_mb}MB."
            )

        content_type = getattr(value, "content_type", "") or ""
        if content_type and content_type not in {
            "image/jpeg",
            "image/png",
            "image/webp",
        }:
            raise serializers.ValidationError("Profile image must be JPG, PNG, or WebP.")

        return value

    def validate(self, attrs):
        request = self.context.get("request")
        user_email = getattr(getattr(request, "user", None), "email", "") if request else ""
        if not user_email and not attrs.get("email"):
            raise serializers.ValidationError({"email": "Email is required."})

        for field in ("name", "bio", "city", "country", "postal_code"):
            if field in attrs and isinstance(attrs[field], str):
                attrs[field] = attrs[field].strip()

        for field in ("title", "first_name", "last_name"):
            if not str(attrs.get(field, "")).strip():
                raise serializers.ValidationError({field: "This field is required."})

        if not attrs.get("github_url"):
            raise serializers.ValidationError({"github_url": "GitHub URL is required."})

        attrs["github_url"] = _validate_public_url(
            attrs.get("github_url"), "GitHub URL"
        )
        if attrs.get("linkedin_url"):
            attrs["linkedin_url"] = _validate_public_url(
                attrs.get("linkedin_url"), "LinkedIn URL"
            )

        for field_label, field_name in [
            ("Personal URL", "personal_url"),
            ("Profile image URL", "profile_image_url"),
        ]:
            if attrs.get(field_name):
                attrs[field_name] = _validate_public_url(
                    attrs[field_name], field_label
                )

        video_aliases = {
            "lecture_video_url": attrs.pop("video_1", "") or attrs.get("lecture_video_url"),
            "talk_slides_url": attrs.pop("video_2", "") or attrs.get("talk_slides_url"),
            "additional_video_url": attrs.pop("video_3", "") or attrs.get("additional_video_url"),
        }
        for key, value in video_aliases.items():
            if value:
                attrs[key] = value

        for field_label, field_name in [
            ("Talk link 1", "lecture_video_url"),
            ("Talk link 2", "talk_slides_url"),
            ("Talk link 3", "additional_video_url"),
        ]:
            if attrs.get(field_name):
                attrs[field_name] = _validate_public_url(
                    attrs[field_name], field_label
                )

        missing_links = [
            field
            for field in ("lecture_video_url", "talk_slides_url", "additional_video_url")
            if not attrs.get(field)
        ]
        if missing_links:
            raise serializers.ValidationError(
                {"talk_links": "All three talk links are required."}
            )

        if attrs.get("is_community_member") == "yes" and not attrs.get("community_name"):
            raise serializers.ValidationError(
                {"community_name": "Community name is required."}
            )

        if attrs.get("is_psf_board_member") == "yes" and not attrs.get("psf_contribution_type"):
            raise serializers.ValidationError(
                {"psf_contribution_type": "PSF contribution type is required."}
            )
        allowed_psf = {value for value, _ in PSF_CONTRIBUTION_CHOICES}
        if attrs.get("psf_contribution_type") and attrs["psf_contribution_type"] not in allowed_psf:
            raise serializers.ValidationError(
                {"psf_contribution_type": "Invalid PSF contribution type."}
            )
        if attrs.get("is_psf_board_member") != "yes":
            attrs["psf_contribution_type"] = ""

        if attrs.get("mentorship_experience") == "yes" and not attrs.get("mentorship_details"):
            raise serializers.ValidationError(
                {"mentorship_details": "Mentorship details are required."}
            )

        experience_years = attrs.get("experience_years")
        if experience_years in ("", None):
            raise serializers.ValidationError(
                {"experience_years": "Experience years is required."}
            )
        try:
            experience_years = int(experience_years)
        except (TypeError, ValueError) as exc:
            raise serializers.ValidationError(
                {"experience_years": "Experience years must be a number."}
            ) from exc
        if experience_years < 0:
            raise serializers.ValidationError(
                {"experience_years": "Experience years must be 0 or greater."}
            )
        attrs["experience_years"] = experience_years

        if not attrs.get("python_expertise"):
            attrs["python_expertise"] = "Python"

        return attrs


class ReviewReasonSerializer(serializers.Serializer):
    reason = serializers.CharField()

    def validate_reason(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Reason is required.")
        return value


class ReviewerEvaluationCreateSerializer(serializers.Serializer):
    profile_completeness = serializers.ChoiceField(
        choices=ReviewerEvaluation.PASS_FAIL_CHOICES
    )
    python_expertise = serializers.ChoiceField(
        choices=ReviewerEvaluation.RATING_CHOICES
    )
    technical_experience = serializers.ChoiceField(
        choices=ReviewerEvaluation.RATING_CHOICES
    )
    speaking_capability = serializers.ChoiceField(
        choices=ReviewerEvaluation.RATING_CHOICES
    )
    community_involvement = serializers.ChoiceField(
        choices=ReviewerEvaluation.RATING_CHOICES
    )
    topic_quality = serializers.ChoiceField(
        choices=ReviewerEvaluation.RATING_CHOICES
    )
    professionalism = serializers.ChoiceField(
        choices=ReviewerEvaluation.PASS_FAIL_CHOICES
    )
    overall_decision = serializers.ChoiceField(
        choices=ReviewerEvaluation.DECISION_CHOICES
    )
    confidence = serializers.ChoiceField(
        choices=ReviewerEvaluation.CONFIDENCE_CHOICES
    )
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if "notes" in attrs and isinstance(attrs["notes"], str):
            attrs["notes"] = attrs["notes"].strip()
        return attrs
