from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ("admin", "Admin"),
        ("employee", "Employee"),
        ("organizer", "Organizer"),
        ("speaker", "Speaker"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="organizer")
    organizer_community_affiliation = models.CharField(
        max_length=10,
        blank=True,
        default="",
    )
    organizer_community_name = models.CharField(
        max_length=200,
        blank=True,
        default="",
    )

    def __str__(self):
        return f"{self.user.username} - {self.role}"


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if kwargs.get("raw", False):
        return
    if created:
        UserProfile.objects.create(user=instance)
