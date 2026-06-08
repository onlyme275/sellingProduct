from django.urls import path
from . import views

urlpatterns = [
    # ---------------- AUTH ----------------
    path("auths/login/", views.login_view, name="login"),
    path("auths/register/", views.register_view, name="register"),

    # ---------------- DASHBOARD ----------------
    path("auths/dashboard/", views.dashboard_view, name="dashboard"),

    # ---------------- ADMIN CRUD USERS ----------------
    path("auths/users/", views.list_users, name="list_users"),          # GET with optional ?role=...
    path("auths/users/create/", views.create_user, name="create_user"), # POST
    path("auths/users/<int:user_id>/update/", views.update_user, name="update_user"),  # PUT
    path("auths/users/<int:user_id>/delete/", views.delete_user, name="delete_user"),  # DELETE
]
