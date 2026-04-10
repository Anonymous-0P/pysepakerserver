from django import forms
from django.contrib.admin.forms import AdminAuthenticationForm


class AdminEmailAuthenticationForm(AdminAuthenticationForm):
    username = forms.EmailField(
        label="Admin Email",
        widget=forms.EmailInput(
            attrs={
                "autofocus": True,
                "placeholder": "Enter admin email",
                "autocomplete": "email",
            }
        ),
    )
