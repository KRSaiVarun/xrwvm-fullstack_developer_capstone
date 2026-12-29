import json
import logging

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from djangoapp.models import CarModel
from djangoapp.restapis import (
    get_request,
    analyze_review_sentiments,
    post_review
)

logger = logging.getLogger(__name__)


# ---------------- AUTHENTICATION ----------------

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
            return JsonResponse(
                {"error": "All fields are required"}, status=400
            )

        if User.objects.filter(username=username).exists():
            return JsonResponse(
                {"error": "Username already exists"}, status=409
            )

        if User.objects.filter(email=email).exists():
            return JsonResponse(
                {"error": "Email already exists"}, status=409
            )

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


# ---------------- DEALERSHIPS ----------------

def get_dealers(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    dealers = get_request("fetchDealers")

    if dealers is None:
        return JsonResponse({"status": 503, "dealers": []}, status=503)

    return JsonResponse({
        "status": 200,
        "dealers": dealers
    })


def get_dealers_by_state(request, state):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    if state.lower() == "all":
        return get_dealers(request)

    dealers = get_request(f"fetchDealers/{state}")

    if dealers is None:
        return JsonResponse({"status": 503, "dealers": []}, status=503)

    return JsonResponse({
        "status": 200,
        "dealers": dealers
    })


def get_dealer(request, dealer_id):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    dealers = get_request(f"fetchDealer/{dealer_id}")

    if dealers is None:
        return JsonResponse({"status": 404, "dealer": []}, status=404)

    if isinstance(dealers, dict) and dealers.get("error"):
        return JsonResponse({"status": 404, "dealer": []}, status=404)

    return JsonResponse({
        "status": 200,
        "dealer": [dealers]
    })


# ---------------- CAR MODELS ----------------

def get_cars(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    car_models = CarModel.objects.select_related("car_make").all()

    cars = [
        {
            "CarMake": car_model.car_make.name,
            "CarModel": car_model.name
        }
        for car_model in car_models
    ]

    return JsonResponse({
        "CarModels": cars
    })


# ---------------- REVIEWS ----------------

def get_dealer_reviews(request, dealer_id):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    reviews = get_request(f"fetchReviews/dealer/{dealer_id}")

    if reviews is None:
        return JsonResponse({"status": 503, "reviews": []}, status=503)

    for review in reviews:
        sentiment = analyze_review_sentiments(review.get("review", ""))

        review["sentiment"] = (
            sentiment.get("sentiment", "neutral")
            if sentiment else "neutral"
        )

    return JsonResponse({
        "status": 200,
        "reviews": reviews
    })


@csrf_exempt
def add_review(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)

    try:
        data = json.loads(request.body)

        required_fields = [
            "name",
            "dealership",
            "review",
            "purchase",
            "purchase_date",
            "car_make",
            "car_model",
            "car_year"
        ]

        if not all(field in data for field in required_fields):
            return JsonResponse({
                "status": 400,
                "error": "Missing required fields"
            }, status=400)

        result = post_review(data)

        if result is None:
            return JsonResponse({
                "status": 503,
                "error": "Unable to save review"
            }, status=503)

        return JsonResponse({
            "status": 200,
            "message": "Review submitted successfully"
        })

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({
            "status": 400,
            "error": "Invalid JSON"
        }, status=400)
