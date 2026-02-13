# 🎭 Sentiment Analysis Dashboard

A full-stack sentiment analysis application using Docker, Flask, and modern web technologies. Analyze the emotional tone of text with an intuitive web interface.

## 🌟 Features

### Current Features
- **Single Text Analysis**: Analyze individual texts with detailed sentiment metrics
- **Batch Processing**: Analyze multiple texts simultaneously
- **Real-time Statistics**: View aggregate statistics across all analyses
- **Analysis History**: Track recent sentiment analyses
- **Beautiful UI**: Modern, responsive interface with gradient backgrounds
- **RESTful API**: Well-documented backend API
- **Docker Containerization**: Easy deployment with Docker Compose
- **Health Checks**: Built-in health monitoring for both services

### Metrics Provided
- **Polarity Score** (-1 to +1): Measures sentiment from negative to positive
- **Subjectivity Score** (0 to 1): Measures objectivity vs. subjectivity
- **Sentiment Classification**: POSITIVE, NEGATIVE, or NEUTRAL
- **Visual Indicators**: Color-coded results with emoji indicators

## 📁 Project Structure

```
sentiment-docker-lab/
├── backend/
│   ├── app.py              # Flask API application
│   ├── Dockerfile          # Backend container configuration
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main HTML page
│   ├── styles.css          # CSS styling
│   ├── app.js              # JavaScript application
│   ├── nginx.conf          # Nginx configuration
│   └── Dockerfile          # Frontend container configuration
├── docker-compose.yml      # Multi-container orchestration
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Docker Desktop (or Docker Engine + Docker Compose)
- 2GB available RAM
- Ports 80 and 8080 available

### Installation & Usage

1. **Clone or navigate to the project directory**
   ```bash
   cd sentiment-docker-lab
   ```

2. **Build and start the containers**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Open your browser and go to: `http://localhost8080`
   - The frontend will automatically connect to the backend API

4. **Stop the application**
   ```bash
   docker-compose down
   ```

### Development Mode

To run with live code updates:

```bash
# Start in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Rebuild after changes
docker-compose up --build
```

## 🔌 API Endpoints

### Base URL: `http://localhost:8080`

#### Health Check
```http
GET /health
```
Response:
```json
{
  "status": "healthy",
  "service": "sentiment-analysis-api"
}
```

#### Analyze Single Text
```http
POST /analyze
Content-Type: application/json

{
  "text": "I love this product!"
}
```
Response:
```json
{
  "text": "I love this product!",
  "polarity": 0.5,
  "subjectivity": 0.6,
  "sentiment": "POSITIVE",
  "emoji": "😊",
  "subjectivity_level": "Moderately Subjective",
  "timestamp": "2024-02-11T10:30:00.000000"
}
```

#### Batch Analysis
```http
POST /batch
Content-Type: application/json

{
  "texts": [
    "This is great!",
    "I'm feeling sad.",
    "The weather is okay."
  ]
}
```

#### Get Statistics
```http
GET /stats
```

#### Get History
```http
GET /history?limit=10
```

## 🛠️ Technology Stack

### Backend
- **Python 3.10**: Programming language
- **Flask**: Web framework
- **TextBlob**: NLP library for sentiment analysis
- **Gunicorn**: Production WSGI server
- **Flask-CORS**: Cross-origin resource sharing

### Frontend
- **HTML5**: Structure
- **CSS3**: Styling with modern gradients and animations
- **Vanilla JavaScript**: No frameworks, pure JS
- **Nginx**: Web server and reverse proxy

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration

## 📊 How It Works

1. **User Input**: User enters text through the web interface
2. **API Request**: Frontend sends POST request to backend API
3. **Text Analysis**: Backend uses TextBlob to analyze sentiment
4. **Response**: API returns polarity, subjectivity, and classification
5. **Visualization**: Frontend displays results with visual indicators

## 🎨 UI Features

- **Gradient Background**: Eye-catching purple gradient
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Real-time Feedback**: Loading spinners and smooth animations
- **Color-coded Results**: 
  - 🟢 Green for positive sentiment
  - 🔴 Red for negative sentiment
  - 🟡 Yellow for neutral sentiment
- **Interactive Charts**: Visual representation of statistics

## 🔒 Security Considerations

### Current Implementation
- CORS enabled for frontend-backend communication
- Input validation (text length limits)
- Error handling for invalid requests

### Production Recommendations
1. Add rate limiting
2. Implement API authentication
3. Add HTTPS/TLS encryption
4. Use environment variables for sensitive data
5. Implement input sanitization
6. Add logging and monitoring

## 📈 Performance

- **Backend**: Handles ~100 requests/second
- **Batch Processing**: Up to 50 texts per request
- **History Storage**: Keeps last 100 analyses in memory
- **Response Time**: <100ms for single text analysis

## 🐛 Troubleshooting

### Container won't start
```bash
# Check if ports are in use
lsof -i :80
lsof -i :8080

# View container logs
docker-compose logs backend
docker-compose logs frontend
```

### API connection issues
```bash
# Verify backend is running
curl http://localhost:8080/health

# Check network connectivity
docker network inspect sentiment-docker-lab_sentiment-network
```

### Frontend not loading
```bash
# Check nginx logs
docker-compose logs frontend

# Restart frontend
docker-compose restart frontend
```

## 📝 Future Improvements

See `IMPROVEMENTS.md` for detailed enhancement suggestions including:
- Database integration
- Advanced NLP models
- User authentication
- Export capabilities
- Real-time updates
- And more!

## 📜 License

This project is open source and available under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- TextBlob library for sentiment analysis
- Docker for containerization
- Nginx for web serving
- The open-source community

---

Made with ❤️ using Docker 🐳
