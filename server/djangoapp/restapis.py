import os
from urllib.parse import quote

import requests
from dotenv import load_dotenv

load_dotenv()

backend_url = os.getenv(
    'backend_url',
    default="http://localhost:3030"
)

sentiment_analyzer_url = os.getenv(
    'sentiment_analyzer_url',
    default="http://localhost:5050/"
)


def get_request(endpoint, **kwargs):
    """Send GET requests to the Express backend."""
    request_url = backend_url.rstrip("/") + "/" + endpoint.lstrip("/")

    try:
        response = requests.get(
            request_url,
            params=kwargs,
            timeout=10
        )
        response.raise_for_status()
        return response.json()

    except (requests.RequestException, ValueError) as error:
        print("Backend GET request failed:", error)
        return None


def analyze_review_sentiments(text):
    """Retrieve sentiment analysis from the Flask microservice."""
    request_url = (
        sentiment_analyzer_url.rstrip("/")
        + "/analyze/"
        + quote(str(text), safe="")
    )

    try:
        response = requests.get(request_url, timeout=10)
        response.raise_for_status()
        return response.json()

    except (requests.RequestException, ValueError) as error:
        print("Sentiment analysis request failed:", error)
        return None


def post_review(data_dict):
    """Submit a review to the Express backend."""
    request_url = backend_url.rstrip("/") + "/insert_review"

    try:
        response = requests.post(
            request_url,
            json=data_dict,
            timeout=10
        )
        response.raise_for_status()
        return response.json()

    except (requests.RequestException, ValueError) as error:
        print("Review submission failed:", error)
        return None
