from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()

    class Meta:
        model = UserProfile
        fields = ['user', 'role']


class RegisterUserSerializer(serializers.Serializer):
    ROLE_CHOICES = [
        ("organizer", "Organizer"),
        ("speaker", "Speaker"),
    ]
    AFFILIATION_CHOICES = [
        ("yes", "Yes"),
        ("no", "No"),
    ]

    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(choices=ROLE_CHOICES, default="organizer")
    organizer_community_affiliation = serializers.ChoiceField(
        choices=AFFILIATION_CHOICES,
        required=False,
        allow_blank=True,
    )
    organizer_community_name = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=200,
    )

    def validate(self, attrs):
        username = (attrs.get("username") or "").strip()
        email = (attrs.get("email") or "").strip()
        role = attrs.get("role", "organizer")
        affiliation = (attrs.get("organizer_community_affiliation") or "").strip().lower()
        community_name = (attrs.get("organizer_community_name") or "").strip()

        if not username:
            raise serializers.ValidationError({"username": "Username is required."})
        if not email:
            raise serializers.ValidationError({"email": "Email is required."})

        if role == "organizer":
            if affiliation != "yes":
                raise serializers.ValidationError(
                    {"organizer_community_affiliation": "Organizers must be affiliated with a Python community."}
                )
            if not community_name:
                raise serializers.ValidationError(
                    {"organizer_community_name": "Organizer community name is required."}
                )
        else:
            affiliation = ""
            community_name = ""

        if User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError({"username": "Username already exists."})

        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError({"email": "Email already exists."})

        attrs["username"] = username
        attrs["email"] = email
        attrs["organizer_community_affiliation"] = affiliation
        attrs["organizer_community_name"] = community_name
        return attrs


class LoginUserSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()

    def validate(self, attrs):
        username = (attrs.get("username") or "").strip()
        if not username:
            raise serializers.ValidationError({"username": "Username is required."})
        attrs["username"] = username
        return attrs
