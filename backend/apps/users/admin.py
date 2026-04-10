from django.contrib import admin, messages
from django.db import transaction
from django.urls import reverse
from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "role")
    search_fields = ("user__username", "user__email", "role")
    list_filter = ("role",)
    actions = ["delete_users_and_profiles"]
    changelist_template = "admin/users/userprofile/change_list.html"
    change_form_template = "admin/users/userprofile/change_form.html"

    @admin.action(description="Delete selected users + profiles")
    def delete_users_and_profiles(self, request, queryset):
        profiles = list(queryset.select_related("user"))
        deleted_users = 0
        missing_users = 0

        with transaction.atomic():
            for profile in profiles:
                if profile.user_id:
                    profile.user.delete()
                    deleted_users += 1
                else:
                    missing_users += 1

        if deleted_users:
            messages.success(
                request, f"Deleted {deleted_users} user account(s) and their profiles."
            )
        if missing_users:
            messages.warning(
                request, f"{missing_users} profile(s) had no linked user to delete."
            )

    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}

        qs = UserProfile.objects.select_related("user")
        extra_context.update(
            {
                "speakers": qs.filter(role="speaker"),
                "organizers": qs.filter(role="organizer"),
                "employees": qs.filter(role="employee"),
                "admins": qs.filter(role="admin"),
            }
        )
        return super().changelist_view(request, extra_context=extra_context)

    def changeform_view(self, request, object_id=None, form_url="", extra_context=None):
        extra_context = extra_context or {}
        if object_id:
            profile = UserProfile.objects.select_related("user").filter(pk=object_id).first()
            if profile and profile.user_id:
                user_meta = profile.user._meta
                extra_context["user_change_url"] = reverse(
                    f"admin:{user_meta.app_label}_{user_meta.model_name}_change",
                    args=(profile.user.pk,),
                )
                extra_context["user_password_url"] = reverse(
                    f"admin:{user_meta.app_label}_{user_meta.model_name}_password_change",
                    args=(profile.user.pk,),
                )
        return super().changeform_view(request, object_id, form_url, extra_context=extra_context)
