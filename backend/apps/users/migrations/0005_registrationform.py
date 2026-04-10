from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("users", "0004_userprofile_organizer_community"),
    ]

    operations = [
        migrations.CreateModel(
            name="RegistrationForm",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("username", models.CharField(max_length=150)),
                ("email", models.EmailField(max_length=254)),
                ("role", models.CharField(choices=[("admin", "Admin"), ("employee", "Employee"), ("organizer", "Organizer"), ("speaker", "Speaker")], default="organizer", max_length=20)),
                ("organizer_community_affiliation", models.CharField(blank=True, default="", max_length=10)),
                ("organizer_community_name", models.CharField(blank=True, default="", max_length=200)),
                ("verification_token", models.CharField(max_length=64, unique=True)),
                ("is_verified", models.BooleanField(default=False)),
                ("verified_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("user", models.OneToOneField(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name="registration_form", to="auth.user")),
            ],
            options={
                "verbose_name": "Registration form",
                "verbose_name_plural": "Registration forms",
            },
        ),
    ]
