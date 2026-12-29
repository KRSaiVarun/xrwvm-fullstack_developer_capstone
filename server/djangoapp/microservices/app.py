from flask import Flask
from nltk.sentiment import SentimentIntensityAnalyzer
from pathlib import Path
import nltk
import json

# Initialize Flask application
app = Flask("Sentiment Analyzer")

# Configure NLTK to find the bundled VADER lexicon
nltk.data.path.append(str(Path(__file__).resolve().parent))

# Initialize VADER Sentiment Analyzer
sia = SentimentIntensityAnalyzer()


# Home route
@app.get('/')
def home():
    return (
        "Welcome to the Sentiment Analyzer. "
        "Use /analyze/text to get the sentiment"
    )


# Sentiment analysis route
@app.get('/analyze/<input_txt>')
def analyze_sentiment(input_txt):

    # Analyze the input text
    scores = sia.polarity_scores(input_txt)

    print(scores)

    pos = float(scores['pos'])
    neg = float(scores['neg'])
    neu = float(scores['neu'])

    # Determine sentiment
    res = "positive"

    if neg > pos and neg > neu:
        res = "negative"

    elif neu > neg and neu > pos:
        res = "neutral"

    # Return JSON response
    result = json.dumps({"sentiment": res})

    print(result)

    return result


# Start Flask server
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5050,
        debug=True
    )
