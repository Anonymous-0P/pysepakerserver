from django.urls import path
from .views import register_user, login_user, verify_email

urlpatterns = [
    path("register/", register_user, name="register"),
    path("login/", login_user, name="login"),
    path("verify-email/<uidb64>/<token>/", verify_email, name="verify-email"),
]
