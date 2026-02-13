from flask import Flask, request, jsonify
from flask_cors import CORS
from textblob import TextBlob
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Store analysis history (in production, use a database)
analysis_history = []

def analyze_sentiment(text: str) -> dict:
    """Analyze sentiment of given text and return detailed results"""
    blob = TextBlob(text)
    polarity = blob.sentiment.polarity
    subjectivity = blob.sentiment.subjectivity
    
    # Determine sentiment category
    if polarity > 0.1:
        sentiment = "POSITIVE"
        emoji = "😊"
    elif polarity < -0.1:
        sentiment = "NEGATIVE"
        emoji = "😠"
    else:
        sentiment = "NEUTRAL"
        emoji = "😐"
    
    # Determine subjectivity level
    if subjectivity > 0.6:
        subjectivity_level = "Highly Subjective"
    elif subjectivity > 0.3:
        subjectivity_level = "Moderately Subjective"
    else:
        subjectivity_level = "Objective"
    
    return {
        "text": text,
        "polarity": round(polarity, 3),
        "subjectivity": round(subjectivity, 3),
        "sentiment": sentiment,
        "emoji": emoji,
        "subjectivity_level": subjectivity_level,
        "timestamp": datetime.now().isoformat()
    }

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "service": "sentiment-analysis-api"}), 200

@app.route('/analyze', methods=['POST'])
def analyze():
    """Analyze sentiment of provided text"""
    try:
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({"error": "No text provided"}), 400
        
        text = data['text'].strip()
        
        if not text:
            return jsonify({"error": "Text cannot be empty"}), 400
        
        if len(text) > 5000:
            return jsonify({"error": "Text too long (max 5000 characters)"}), 400
        
        result = analyze_sentiment(text)
        
        # Add to history (keep last 100)
        analysis_history.append(result)
        if len(analysis_history) > 100:
            analysis_history.pop(0)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/batch', methods=['POST'])
def batch_analyze():
    """Analyze sentiment of multiple texts"""
    try:
        data = request.get_json()
        
        if not data or 'texts' not in data:
            return jsonify({"error": "No texts provided"}), 400
        
        texts = data['texts']
        
        if not isinstance(texts, list):
            return jsonify({"error": "texts must be an array"}), 400
        
        if len(texts) > 50:
            return jsonify({"error": "Maximum 50 texts per batch"}), 400
        
        results = []
        for text in texts:
            if text and text.strip():
                results.append(analyze_sentiment(text.strip()))
        
        return jsonify({"results": results, "count": len(results)}), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/history', methods=['GET'])
def get_history():
    """Get analysis history"""
    limit = request.args.get('limit', 10, type=int)
    limit = min(limit, 100)  # Max 100 items
    
    return jsonify({
        "history": analysis_history[-limit:][::-1],  # Most recent first
        "total": len(analysis_history)
    }), 200

@app.route('/stats', methods=['GET'])
def get_stats():
    """Get analysis statistics"""
    if not analysis_history:
        return jsonify({
            "total_analyses": 0,
            "sentiment_distribution": {},
            "average_polarity": 0,
            "average_subjectivity": 0
        }), 200
    
    sentiment_counts = {"POSITIVE": 0, "NEGATIVE": 0, "NEUTRAL": 0}
    total_polarity = 0
    total_subjectivity = 0
    
    for item in analysis_history:
        sentiment_counts[item['sentiment']] += 1
        total_polarity += item['polarity']
        total_subjectivity += item['subjectivity']
    
    count = len(analysis_history)
    
    return jsonify({
        "total_analyses": count,
        "sentiment_distribution": sentiment_counts,
        "average_polarity": round(total_polarity / count, 3),
        "average_subjectivity": round(total_subjectivity / count, 3)
    }), 200

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', port=port, debug=False)
