# Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         User's Browser                           │
│                      http://localhost                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP Request
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND CONTAINER                            │
│                         (Port 80)                                │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                  Nginx Web Server                           │ │
│  │                                                              │ │
│  │  Serves:                                                     │ │
│  │  • index.html   (Web interface)                             │ │
│  │  • styles.css   (Styling)                                   │ │
│  │  • app.js       (Frontend logic)                            │ │
│  │                                                              │ │
│  │  Reverse Proxy:                                             │ │
│  │  /api/* ──────────────────────────────────────────────────┐ │ │
│  └────────────────────────────────────────────────────────────┼─┘ │
│                                                                 │   │
└─────────────────────────────────────────────────────────────────┘   │
                                                                      │
                            Docker Network                            │
                        (sentiment-network)                           │
                                                                      │
┌─────────────────────────────────────────────────────────────────┐   │
│                    BACKEND CONTAINER                             │   │
│                        (Port 5000)                               │   │
│  ┌────────────────────────────────────────────────────────────┐ │   │
│  │              Gunicorn WSGI Server                           │ │   │
│  │                  (2 Workers)                                │ │◄──┘
│  │                                                              │ │
│  │  ┌────────────────────────────────────────────────────────┐ │ │
│  │  │            Flask Application                            │ │ │
│  │  │                                                          │ │ │
│  │  │  Routes:                                                 │ │ │
│  │  │  GET  /health      → Health check                       │ │ │
│  │  │  POST /analyze     → Single text analysis               │ │ │
│  │  │  POST /batch       → Batch analysis                     │ │ │
│  │  │  GET  /history     → Analysis history                   │ │ │
│  │  │  GET  /stats       → Statistics                         │ │ │
│  │  │                                                          │ │ │
│  │  │  ┌────────────────────────────────────────────────────┐ │ │ │
│  │  │  │           TextBlob NLP Engine                       │ │ │ │
│  │  │  │                                                      │ │ │ │
│  │  │  │  • Sentiment Analysis                               │ │ │ │
│  │  │  │  • Polarity Scoring                                 │ │ │ │
│  │  │  │  • Subjectivity Analysis                            │ │ │ │
│  │  │  └────────────────────────────────────────────────────┘ │ │ │
│  │  │                                                          │ │ │
│  │  │  In-Memory Storage:                                     │ │ │
│  │  │  • analysis_history[] (Last 100 analyses)              │ │ │
│  │  │                                                          │ │ │
│  │  └────────────────────────────────────────────────────────┘ │ │
│  │                                                              │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Single Text Analysis Flow

```
User Input
    ↓
┌───────────────────────────────────────────┐
│ 1. User enters text in web interface     │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 2. Frontend JS sends POST to /api/analyze│
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 3. Nginx proxies to backend:5000/analyze │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 4. Flask validates input                  │
│    • Check if text exists                 │
│    • Check length (max 5000 chars)        │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 5. TextBlob analyzes sentiment            │
│    • Calculate polarity                   │
│    • Calculate subjectivity               │
│    • Classify sentiment                   │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 6. Store in history                       │
│    • Add to analysis_history[]            │
│    • Keep last 100 entries                │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 7. Return JSON response                   │
│    {                                       │
│      "polarity": 0.5,                     │
│      "subjectivity": 0.6,                 │
│      "sentiment": "POSITIVE",             │
│      "emoji": "😊"                        │
│    }                                       │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ 8. Frontend displays results               │
│    • Show sentiment with emoji            │
│    • Update polarity indicator            │
│    • Display subjectivity level           │
└───────────────────────────────────────────┘
```

### 2. Batch Analysis Flow

```
Multiple Texts Input
    ↓
┌───────────────────────────────────────────┐
│ User enters multiple lines of text        │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ Frontend splits by newline                │
│ Creates array of texts                    │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ POST to /api/batch                        │
│ { "texts": ["text1", "text2", ...] }      │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ Backend validates                          │
│ • Max 50 texts                            │
│ • Each text not empty                     │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ Loop through each text                    │
│ Analyze with TextBlob                     │
│ Collect all results                       │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ Return array of results                   │
│ { "results": [...], "count": N }          │
└───────────────┬───────────────────────────┘
                ↓
┌───────────────────────────────────────────┐
│ Frontend displays each result             │
│ Color-coded by sentiment                  │
└───────────────────────────────────────────┘
```

## Container Communication

```
┌──────────────────────┐
│   docker-compose     │
│      network         │
│  sentiment-network   │
└──────────────────────┘
         │
         │ Creates isolated network
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌─────────┐ ┌─────────┐
│frontend │ │ backend │
│         │ │         │
│ nginx   │ │  flask  │
│         │ │         │
└─────────┘ └─────────┘
    │             ▲
    │             │
    └─────────────┘
     Can communicate
     via service names
```

## Health Check Flow

```
Docker Engine
    │
    ├─ Every 30 seconds
    │
    ▼
┌──────────────────────────────┐
│ Frontend Health Check         │
│ wget http://localhost/        │
│ ✅ or ❌                       │
└──────────────────────────────┘

    ▼
┌──────────────────────────────┐
│ Backend Health Check          │
│ GET http://localhost:5000/health│
│ ✅ {"status": "healthy"}      │
│ or ❌                         │
└──────────────────────────────┘
```

## File Organization in Containers

### Frontend Container
```
/usr/share/nginx/html/
├── index.html
├── styles.css
└── app.js

/etc/nginx/conf.d/
└── nginx.conf
```

### Backend Container
```
/app/
└── app.py

/root/.local/share/textblob/
└── corpora/
    └── (TextBlob data)
```

## Port Mapping

```
Host Machine          Docker Network
─────────────         ──────────────

localhost:80    →     frontend:80
                          ↓
                      Nginx serves
                      static files
                          ↓
                      Proxies /api/*
                          ↓
localhost:5000  →     backend:5000
                          ↓
                      Flask API
```

## Request/Response Example

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Browser: http://localhost/                              │
│    ↓                                                        │
│    Frontend: Loads index.html, styles.css, app.js          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 2. User: Types "I love Docker!" and clicks Analyze         │
│    ↓                                                        │
│    JavaScript: Sends POST /api/analyze                     │
│    {                                                        │
│      "text": "I love Docker!"                              │
│    }                                                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 3. Nginx: Receives at /api/analyze                         │
│    ↓                                                        │
│    Strips /api prefix                                      │
│    ↓                                                        │
│    Forwards to http://backend:5000/analyze                 │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 4. Flask: Receives at /analyze                             │
│    ↓                                                        │
│    Validates input                                         │
│    ↓                                                        │
│    TextBlob: Analyzes "I love Docker!"                     │
│    ↓                                                        │
│    Returns:                                                │
│    {                                                        │
│      "text": "I love Docker!",                            │
│      "polarity": 0.5,                                     │
│      "subjectivity": 0.6,                                 │
│      "sentiment": "POSITIVE",                             │
│      "emoji": "😊",                                       │
│      "subjectivity_level": "Moderately Subjective",       │
│      "timestamp": "2024-02-11T10:30:00"                   │
│    }                                                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 5. JavaScript: Receives response                           │
│    ↓                                                        │
│    Updates DOM:                                            │
│    • Shows "😊 POSITIVE"                                   │
│    • Sets polarity indicator to 75%                        │
│    • Displays "Moderately Subjective"                      │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack Layers

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  HTML5 + CSS3 + Vanilla JavaScript      │
│         (User Interface)                │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│           Web Server Layer              │
│        Nginx (Alpine Linux)             │
│     (Static Files + Reverse Proxy)      │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│        Application Layer                │
│    Flask + Gunicorn + Python 3.10       │
│          (Business Logic)               │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│          Processing Layer               │
│   TextBlob (NLP/Sentiment Analysis)     │
│        (Data Processing)                │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│          Storage Layer                  │
│      In-Memory (Python List)            │
│   (Can be upgraded to PostgreSQL)       │
└─────────────────────────────────────────┘
```

## Scaling Architecture (Future)

```
                Load Balancer
                     │
        ┌────────────┼────────────┐
        ↓            ↓            ↓
    Frontend     Frontend     Frontend
    Instance 1   Instance 2   Instance 3
        │            │            │
        └────────────┼────────────┘
                     │
                Load Balancer
                     │
        ┌────────────┼────────────┐
        ↓            ↓            ↓
     Backend      Backend      Backend
    Instance 1   Instance 2   Instance 3
        │            │            │
        └────────────┼────────────┘
                     │
              ┌──────┴──────┐
              ↓             ↓
          Database       Redis
         PostgreSQL      Cache
```

This architecture provides a solid foundation for scaling and adding new features!
