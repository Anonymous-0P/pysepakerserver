from rest_framework.permissions import BasePermission


# ⭐ Speaker permission (existing)
class IsSpeaker(BasePermission):
    def has_permission(self, request, view):
        return (
            hasattr(request.user, "userprofile")
            and request.user.userprofile.role == "speaker"
        )


# ⭐ Employee permission (NEW)
class IsEmployee(BasePermission):
    def has_permission(self, request, view):
        return (
            hasattr(request.user, "userprofile")
            and request.user.userprofile.role == "employee"
        )


# ⭐ Admin permission (NEW)
class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            hasattr(request.user, "userprofile")
            and request.user.userprofile.role == "admin"
        )


# ⭐ Organizer permission
class IsOrganizer(BasePermission):
    def has_permission(self, request, view):
        return (
            hasattr(request.user, "userprofile")
            and request.user.userprofile.role == "organizer"
        )
