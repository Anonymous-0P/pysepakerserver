from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend
from django.db.models import Q


class EmailOrUsernameBackend(ModelBackend):
    """
    Allows authentication using either username or email in the username field.
    This keeps Django admin compatible while letting admins sign in by email.
    """

    def authenticate(self, request, username=None, password=None, **kwargs):
        UserModel = get_user_model()

        if username is None:
            username = kwargs.get(UserModel.USERNAME_FIELD)

        if username is None or password is None:
            return None

        user = (
            UserModel.objects.filter(
                Q(email__iexact=username) | Q(username__iexact=username)
            )
            .order_by("id")
            .first()
        )
        if user is None:
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None
