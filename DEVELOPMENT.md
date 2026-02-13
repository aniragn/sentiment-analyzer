# 👨‍💻 Development Guide

Guide for developers who want to contribute to or modify the Sentiment Analysis Dashboard.

## Development Setup

### Prerequisites
- Docker Desktop or Docker Engine + Docker Compose
- Git
- Code editor (VS Code recommended)
- Basic knowledge of Python, JavaScript, and Docker

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sentiment-docker-lab
   ```

2. **Start in development mode**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:8080
   - API Docs: http://localhost:8080/health

## Project Structure

```
sentiment-docker-lab/
├── backend/                 # Python Flask API
│   ├── app.py              # Main application
│   ├── Dockerfile          # Container config
│   └── requirements.txt    # Python dependencies
│
├── frontend/               # Web interface
│   ├── index.html         # Main page
│   ├── styles.css         # Styling
│   ├── app.js            # JavaScript logic
│   ├── nginx.conf        # Web server config
│   └── Dockerfile        # Container config
│
├── my_data/              # Sample data
│   └── input.txt
│
├── docker-compose.yml    # Orchestration
├── README.md            # User documentation
├── IMPROVEMENTS.md      # Future enhancements
├── TROUBLESHOOTING.md  # Debug guide
└── start.sh            # Quick start script
```

## Development Workflow

### Backend Development

1. **Make changes to backend/app.py**

2. **Test locally** (without Docker)
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   python -m textblob.download_corpora
   python app.py
   ```

3. **Test with Docker**
   ```bash
   docker-compose up --build backend
   ```

4. **Run manual API tests**
   ```bash
   # Health check
   curl http://localhost:8080/health
   
   # Analyze text
   curl -X POST http://localhost:8080/analyze \
     -H "Content-Type: application/json" \
     -d '{"text":"I love this!"}'
   
   # Batch analysis
   curl -X POST http://localhost:8080/batch \
     -H "Content-Type: application/json" \
     -d '{"texts":["Great!","Bad!","Okay"]}'
   ```

### Frontend Development

1. **Make changes to frontend files**
   - index.html
   - styles.css
   - app.js

2. **Test locally** (simple HTTP server)
   ```bash
   cd frontend
   python -m http.server 8080
   # Or use: npx http-server -p 8080
   ```
   
   Note: API calls won't work without nginx proxy

3. **Test with Docker**
   ```bash
   docker-compose up --build frontend
   ```

4. **Live reload during development**
   ```bash
   # Use volume mounts for live reload
   # Add to docker-compose.yml:
   volumes:
     - ./frontend:/usr/share/nginx/html
   ```

### Testing Changes

1. **Rebuild specific service**
   ```bash
   docker-compose up --build backend
   # or
   docker-compose up --build frontend
   ```

2. **View logs**
   ```bash
   docker-compose logs -f backend
   docker-compose logs -f frontend
   ```

3. **Access container shell**
   ```bash
   docker-compose exec backend bash
   docker-compose exec frontend sh
   ```

## Adding New Features

### Adding a New API Endpoint

1. **Define the route in backend/app.py**
   ```python
@app.route('/new-endpoint', methods=['POST'])
   def new_feature():
       try:
           data = request.get_json()
           # Process data
           result = process_data(data)
           return jsonify(result), 200
       except Exception as e:
           return jsonify({"error": str(e)}), 500
   ```

2. **Update API documentation**
   - Add to README.md

3. **Test the endpoint**
   ```bash
   curl -X POST http://localhost:5000/new-endpoint \
     -H "Content-Type: application/json" \
     -d '{"data":"test"}'
   ```

4. **Add frontend integration** in app.js
   ```javascript
   async function callNewFeature(data) {
       const response = await fetch(`${API_BASE_URL}/new-endpoint`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(data)
       });
       return await response.json();
   }
   ```

### Adding a New Frontend Component

1. **Add HTML structure** in index.html
   ```html
   <section class="card">
       <h2>New Feature</h2>
       <div id="newFeature">
           <!-- Content -->
       </div>
   </section>
   ```

2. **Add styles** in styles.css
   ```css
   #newFeature {
       padding: 20px;
       background: var(--bg-color);
   }
   ```

3. **Add JavaScript logic** in app.js
   ```javascript
   const newFeatureBtn = document.getElementById('newFeatureBtn');
   newFeatureBtn.addEventListener('click', handleNewFeature);
   
   function handleNewFeature() {
       // Implementation
   }
   ```

## Code Style Guidelines

### Python (Backend)

```python
# Use type hints
def analyze_sentiment(text: str) -> dict:
    """Analyze sentiment of text"""
    pass

# Use docstrings
def process_data(data):
    """
    Process input data and return results.
    
    Args:
        data (dict): Input data
        
    Returns:
        dict: Processed results
    """
    pass

# Handle errors properly
try:
    result = risky_operation()
except ValueError as e:
    logger.error(f"Validation error: {e}")
    return jsonify({"error": str(e)}), 400
except Exception as e:
    logger.error(f"Unexpected error: {e}")
    return jsonify({"error": "Internal server error"}), 500
```

### JavaScript (Frontend)

```javascript
// Use const/let, not var
const API_URL = '/api';
let currentResults = null;

// Use async/await
async function fetchData() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Fetch error:', error);
        throw error;
    }
}

// Use meaningful names
function displayAnalysisResults(results) {
    // Not: function d(r)
}

// Add comments for complex logic
// Calculate position based on polarity scale (-1 to 1)
const position = ((polarity + 1) / 2) * 100;
```

### CSS

```css
/* Use CSS variables for consistency */
:root {
    --primary-color: #4f46e5;
}

/* Use BEM-like naming */
.result-card {}
.result-card__title {}
.result-card--highlighted {}

/* Mobile-first approach */
.container {
    width: 100%;
}

@media (min-width: 768px) {
    .container {
        width: 750px;
    }
}
```

## Testing

### Manual Testing Checklist

- [ ] Single text analysis works
- [ ] Batch analysis works
- [ ] Statistics display correctly
- [ ] History loads properly
- [ ] Error handling works
- [ ] Loading indicators show
- [ ] Responsive on mobile
- [ ] API endpoints return correct data
- [ ] CORS is properly configured

### Automated Testing (Future)

```python
# backend/tests/test_api.py
import pytest
from app import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_analyze_positive(client):
    response = client.post('/analyze', json={
        'text': 'I love this!'
    })
    assert response.status_code == 200
    data = response.get_json()
    assert data['sentiment'] == 'POSITIVE'
    assert data['polarity'] > 0

def test_analyze_empty(client):
    response = client.post('/analyze', json={'text': ''})
    assert response.status_code == 400
```

## Debugging

### Backend Debugging

1. **Add print statements**
   ```python
   print(f"DEBUG: Processing text: {text}")
   ```

2. **Use Python debugger**
   ```python
   import pdb; pdb.set_trace()
   ```

3. **Enable Flask debug mode** (development only!)
   ```python
   if __name__ == '__main__':
       app.run(host='0.0.0.0', port=5000, debug=True)
   ```

### Frontend Debugging

1. **Use browser DevTools**
   - Console: Check for JavaScript errors
   - Network: Inspect API requests/responses
   - Elements: Debug CSS and HTML

2. **Add console logs**
   ```javascript
   console.log('API Response:', data);
   console.error('Error occurred:', error);
   ```

3. **Use debugger statement**
   ```javascript
   debugger; // Execution will pause here
   ```

## Performance Optimization

### Backend

1. **Add caching**
   ```python
   from functools import lru_cache
   
   @lru_cache(maxsize=1000)
   def analyze_cached(text):
       return analyze_sentiment(text)
   ```

2. **Optimize TextBlob usage**
   - Avoid re-analyzing same text
   - Use batch processing when possible

3. **Profile code**
   ```python
   import cProfile
   cProfile.run('analyze_sentiment(text)')
   ```

### Frontend

1. **Minimize DOM operations**
   ```javascript
   // Bad: Multiple DOM updates
   for (let item of items) {
       list.innerHTML += `<div>${item}</div>`;
   }
   
   // Good: Single DOM update
   const html = items.map(item => `<div>${item}</div>`).join('');
   list.innerHTML = html;
   ```

2. **Debounce expensive operations**
   ```javascript
   function debounce(func, wait) {
       let timeout;
       return function(...args) {
           clearTimeout(timeout);
           timeout = setTimeout(() => func.apply(this, args), wait);
       };
   }
   
   const debouncedAnalyze = debounce(analyzeSentiment, 500);
   ```

3. **Use event delegation**
   ```javascript
   // Instead of adding listeners to each item
   document.querySelector('#list').addEventListener('click', (e) => {
       if (e.target.matches('.item')) {
           handleItemClick(e.target);
       }
   });
   ```

## Deployment

### Production Checklist

- [ ] Remove debug mode from Flask
- [ ] Set secure secret keys
- [ ] Use environment variables for config
- [ ] Enable HTTPS
- [ ] Add rate limiting
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Test error handling
- [ ] Optimize images
- [ ] Minify JavaScript and CSS

### Environment Variables

Create `.env` file (don't commit!):
```
FLASK_ENV=production
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://redis:6379
```

Update docker-compose.yml:
```yaml
services:
  backend:
    env_file:
      - .env
```

## Git Workflow

### Branch Strategy

```bash
main          # Production-ready code
├── develop   # Development branch
    ├── feature/new-feature
    ├── bugfix/fix-issue
    └── hotfix/critical-fix
```

### Commit Messages

```bash
# Format: type(scope): message

feat(api): add emotion detection endpoint
fix(frontend): resolve CORS issue
docs(readme): update installation instructions
refactor(backend): improve error handling
test(api): add unit tests for analyze endpoint
```

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tested locally
- [ ] Tested in Docker
- [ ] Added unit tests

## Screenshots (if applicable)
```

## Resources

### Learning Resources
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Docker Documentation](https://docs.docker.com/)
- [TextBlob Guide](https://textblob.readthedocs.io/)
- [MDN Web Docs](https://developer.mozilla.org/)

### Tools
- [Postman](https://www.postman.com/) - API testing
- [VS Code](https://code.visualstudio.com/) - Code editor
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

## Getting Help

- Check TROUBLESHOOTING.md
- Review existing issues
- Ask in discussions
- Join our community chat

Happy coding! 🚀
