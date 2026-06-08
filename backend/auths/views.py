from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import User
from .serializers import UserCreateUpdateSerializer, LoginSerializer

# ---------------- HELPER: JWT TOKEN ----------------
def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

# ---------------- LOGIN ----------------
@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")
    user = authenticate(username=username, password=password)

    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            "username": user.username,
            "full_name": user.full_name,
            "role": user.role,
            "tokens": {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
            }
        })
    return Response({"error": "Invalid credentials"}, status=401)

@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    """
    Public endpoint to register a new user (default student role).
    """
    data = {
        "username": request.data.get("username"),
        "full_name": request.data.get("full_name"),
        "password": request.data.get("password"),
        "role": "student",
    }

    serializer = UserCreateUpdateSerializer(data=data)
    if serializer.is_valid():
        user = serializer.save()
        tokens = get_tokens_for_user(user)
        return Response(
            {
                "username": user.username,
                "full_name": user.full_name,
                "role": user.role,
                "tokens": tokens,
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ---------------- LOGOUT ----------------
# JWT is stateless, so logout on frontend by deleting tokens

# ---------------- DASHBOARDS ----------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_view(request):
    role = request.user.role
    if role == "admin":
        message = "Welcome to Admin Dashboard"
    elif role == "student":
        message = "Welcome to Student Dashboard"
    elif role == "communication":
        message = "Welcome to Communication Dashboard"
    else:
        message = "Welcome"
    return Response({"message": message})

# ---------------- ADMIN CRUD USERS ----------------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_user(request):
    if request.user.role != "admin":
        return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)

    serializer = UserCreateUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({"message": "User created", "user": serializer.data})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_users(request):
    if request.user.role != "admin":
        return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)

    role_filter = request.query_params.get("role", None)
    users = User.objects.all()
    if role_filter:
        users = users.filter(role=role_filter)
    serializer = UserCreateUpdateSerializer(users, many=True)
    return Response(serializer.data)

@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_user(request, user_id):
    if request.user.role != "admin":
        return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = UserCreateUpdateSerializer(user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({"message": "User updated", "user": serializer.data})

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_user(request, user_id):
    if request.user.role != "admin":
        return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    user.delete()
    return Response({"message": "User deleted"})




