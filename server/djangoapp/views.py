import json
import logging

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

logger = logging.getLogger(__name__)


@csrf_exempt
def login_user(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)

    try:
        data = json.loads(request.body)
        username = data.get("userName", "")
        password = data.get("password", "")

        user = authenticate(request, username=username, password=password)

        if user is not None:
            login(request, user)
            return JsonResponse({
                "userName": username,
                "status": "Authenticated"
            })

        return JsonResponse({
            "userName": username,
            "status": "Invalid credentials"
        }, status=401)

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)


@csrf_exempt
def registration(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)

    try:
        data = json.loads(request.body)

        first_name = data.get("firstName", "").strip()
        last_name = data.get("lastName", "").strip()
        username = data.get("userName", "").strip()
        email = data.get("email", "").strip()
        password = data.get("password", "")

        if not all([first_name, last_name, username, email, password]):
            return JsonResponse({
                "error": "All fields are required"
            }, status=400)

        if User.objects.filter(username=username).exists():
            return JsonResponse({
                "error": "Username already exists"
            }, status=409)

        if User.objects.filter(email=email).exists():
            return JsonResponse({
                "error": "Email already exists"
            }, status=409)

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name
        )

        return JsonResponse({
            "userName": user.username,
            "status": "Registration successful"
        }, status=201)

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)


@csrf_exempt
def logout_request(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    logout(request)
    return JsonResponse({"status": "Logged out"})
