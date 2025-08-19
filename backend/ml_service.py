from flask import Flask, request, jsonify
from flask_cors import CORS
import datetime

app = Flask(__name__)
CORS(app)  # allow all origins

# Health check endpoint
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "models": ["dummy_model_v1"],
        "lastUpdated": datetime.datetime.now().isoformat()
    })

# Single prediction endpoint
@app.route("/predict", methods=["GET"])
def predict():
    symbol = request.args.get("symbol", "UNKNOWN")
    horizon = request.args.get("horizon", "7d")

    return jsonify({
        "predictions": [100, 101, 102, 103, 104],
        "confidence": 0.85,
        "trend": "up",
        "symbol": symbol,
        "horizon": horizon
    })

# Batch predictions endpoint
@app.route("/predict/batch", methods=["POST"])
def predict_batch():
    data = request.get_json()
    symbols = data.get("symbols", [])
    horizon = data.get("horizon", "7d")

    predictions = {s: {"predictions": [100, 101, 102], "confidence": 0.8, "trend": "up"} for s in symbols}

    return jsonify({
        "predictions": predictions,
        "horizon": horizon
    })

# Model accuracy endpoint
@app.route("/models/accuracy", methods=["GET"])
def model_accuracy():
    return jsonify({
        "accuracy": {
            "dummy_model_v1": 0.92
        }
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
