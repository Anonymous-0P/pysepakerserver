from django.urls import path
from .views import (
    admin_dashboard,
    approve_speaker,
    list_all_requests,
    admin_login,
    employee_login,   # ⭐ NEW
)

urlpatterns = [
    # ⭐ Admin auth
    path('login/', admin_login, name='admin-login'),
    path('employee-login/', employee_login, name='employee-login'),  # ⭐ NEW

    # ⭐ Admin dashboard
    path('', admin_dashboard, name='admin-dashboard'),

    # ⭐ Admin actions
    path('approve-speaker/<int:id>/', approve_speaker, name='approve-speaker'),
    path('requests/', list_all_requests, name='admin-all-requests'),
]