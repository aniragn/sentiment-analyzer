# 🔧 Troubleshooting Guide

Common issues and their solutions for the Sentiment Analysis Dashboard.

## Table of Contents
1. [Container Issues](#container-issues)
2. [Network Issues](#network-issues)
3. [API Issues](#api-issues)
4. [Frontend Issues](#frontend-issues)
5. [Performance Issues](#performance-issues)

---

## Container Issues

### Containers won't start

**Symptom**: `docker-compose up` fails

**Solutions**:

1. **Check if Docker daemon is running**
   ```bash
   docker info
   # If error, start Docker Desktop or Docker daemon
   ```

2. **Check port availability**
   ```bash
   # Check if port 80 is in use
   lsof -i :80
   
   # Check if port 8080 is in use
   lsof -i :8080
   
   # Kill process if needed (replace PID)
   kill -9 <PID>
   ```

3. **Check Docker Compose version**
   ```bash
   docker-compose --version
   # Should be v2.0 or higher
   ```

4. **Clean rebuild**
   ```bash
   docker-compose down -v
   docker-compose build --no-cache
   docker-compose up
   ```

### Container exits immediately

**Symptom**: Container starts then stops

**Solutions**:

1. **View container logs**
   ```bash
   docker-compose logs backend
   docker-compose logs frontend
   ```

2. **Check for syntax errors**
   - Review app.py for Python errors
   - Check nginx.conf for configuration errors

3. **Verify requirements.txt**
   ```bash
   # Rebuild with verbose output
   docker-compose build --progress=plain
   ```

### Out of memory errors

**Symptom**: Container crashes with OOM error

**Solutions**:

1. **Increase Docker memory limit**
   - Docker Desktop → Settings → Resources → Memory
   - Increase to at least 4GB

2. **Reduce worker count**
   ```dockerfile
   # In backend/Dockerfile, reduce workers
   CMD ["gunicorn", "--workers", "1", ...]
   ```

---

## Network Issues

### Cannot connect to backend from frontend

**Symptom**: Frontend shows connection errors

**Solutions**:

1. **Verify network exists**
   ```bash
   docker network ls
   docker network inspect sentiment-docker-lab_sentiment-network
   ```

2. **Check service names in nginx.conf**
   ```nginx
   # Should match service name in docker-compose.yml
   proxy_pass http://backend:8080/;
   ```

3. **Restart networking**
   ```bash
   docker-compose down
   docker network prune
   docker-compose up
   ```

### CORS errors in browser

**Symptom**: Browser console shows CORS errors

**Solutions**:

1. **Verify CORS is enabled in backend**
   ```python
   # In app.py
   CORS(app)
   ```

2. **Check nginx proxy headers**
   ```nginx
   # Should include proper headers
   proxy_set_header Host $host;
   ```

3. **Clear browser cache**
   - Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

---

## API Issues

### API returns 500 errors

**Symptom**: All API requests fail with 500

**Solutions**:

1. **Check backend logs**
   ```bash
   docker-compose logs -f backend
   ```

2. **Verify TextBlob installation**
   ```bash
   docker-compose exec backend python -c "from textblob import TextBlob; print('OK')"
   ```

3. **Test API directly**
   ```bash
   curl -X POST http://localhost:8080/analyze \
     -H "Content-Type: application/json" \
     -d '{"text":"test"}'
   ```

### API returns 404 errors

**Symptom**: Endpoints not found

**Solutions**:

1. **Verify correct endpoint**
   ```bash
   # Should be /analyze not /api/analyze on backend
   curl http://localhost:8080/health
   ```

2. **Check nginx proxy configuration**
   ```nginx
   # Should strip /api/ prefix
   location /api/ {
       proxy_pass http://backend:8080/;
   }
   ```

### Slow API responses

**Symptom**: Analysis takes >5 seconds

**Solutions**:

1. **Check text length**
   - Limit to 5000 characters
   - Split large texts into batches

2. **Add caching**
   - Implement Redis caching (see IMPROVEMENTS.md)

3. **Increase workers**
   ```dockerfile
   CMD ["gunicorn", "--workers", "4", ...]
   ```

---

## Frontend Issues

### Page won't load

**Symptom**: White screen or 404

**Solutions**:

1. **Check nginx logs**
   ```bash
   docker-compose logs frontend
   ```

2. **Verify files were copied**
   ```bash
   docker-compose exec frontend ls -la /usr/share/nginx/html/
   ```

3. **Check nginx configuration**
   ```bash
   docker-compose exec frontend nginx -t
   ```

### JavaScript errors in console

**Symptom**: Functionality doesn't work

**Solutions**:

1. **Check browser console**
   - Open DevTools (F12)
   - Look for JavaScript errors

2. **Verify API_BASE_URL**
   ```javascript
   // In app.js, should be '/api'
   const API_BASE_URL = '/api';
   ```

3. **Clear browser cache**
   - Hard refresh
   - Clear site data in DevTools

### Styles not loading

**Symptom**: Page looks broken, no CSS

**Solutions**:

1. **Verify CSS file exists**
   ```bash
   docker-compose exec frontend cat /usr/share/nginx/html/styles.css
   ```

2. **Check Content-Type header**
   - Should be `text/css`
   - Check in Network tab of DevTools

3. **Check file permissions**
   ```bash
   docker-compose exec frontend ls -la /usr/share/nginx/html/
   ```

---

## Performance Issues

### High CPU usage

**Solutions**:

1. **Limit concurrent requests**
   - Add rate limiting
   - Reduce gunicorn workers

2. **Monitor resource usage**
   ```bash
   docker stats
   ```

3. **Optimize TextBlob usage**
   - Cache results
   - Use batch processing

### High memory usage

**Solutions**:

1. **Clear history periodically**
   ```python
   # In app.py, reduce history size
   if len(analysis_history) > 50:  # Changed from 100
       analysis_history.pop(0)
   ```

2. **Use database instead of in-memory storage**
   - See IMPROVEMENTS.md for database integration

3. **Restart containers regularly**
   ```bash
   docker-compose restart
   ```

### Slow page load

**Solutions**:

1. **Enable gzip compression**
   - Already enabled in nginx.conf
   - Verify with browser DevTools

2. **Optimize images (if added)**
   - Compress images
   - Use modern formats (WebP)

3. **Minify JavaScript and CSS**
   ```bash
   # Use terser for JS
   npm install -g terser
   terser app.js -o app.min.js
   
   # Use cssnano for CSS
   npm install -g cssnano-cli
   cssnano styles.css styles.min.css
   ```

---

## Database Issues (If Implemented)

### Cannot connect to database

**Solutions**:

1. **Check database container**
   ```bash
   docker-compose logs database
   docker-compose exec database psql -U sentiment_user -d sentiment_db
   ```

2. **Verify connection string**
   ```python
   DATABASE_URL = "postgresql://sentiment_user:password@database:5432/sentiment_db"
   ```

3. **Check network connectivity**
   ```bash
   docker-compose exec backend ping database
   ```

---

## General Debugging Commands

### View all container logs
```bash
docker-compose logs -f --tail=100
```

### Inspect specific container
```bash
docker-compose exec backend bash
docker-compose exec frontend sh
```

### Check container health
```bash
docker-compose ps
```

### Restart specific service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### View resource usage
```bash
docker stats
```

### Clean everything and start fresh
```bash
docker-compose down -v
docker system prune -a
docker-compose up --build
```

---

## Getting Help

If you're still experiencing issues:

1. **Check the logs first**
   ```bash
   docker-compose logs -f
   ```

2. **Search for similar issues**
   - Check GitHub Issues
   - Search Stack Overflow

3. **Provide details when asking for help**
   - Docker version: `docker --version`
   - OS: `uname -a` (Linux/Mac) or `ver` (Windows)
   - Error messages from logs
   - Steps to reproduce

4. **Create a minimal reproducible example**
   - Isolate the problem
   - Test with simple inputs

---

## Prevention Tips

1. **Always check logs first** - Most issues show clear error messages
2. **Keep Docker updated** - Use latest stable versions
3. **Monitor resource usage** - Prevent OOM and CPU issues
4. **Regular restarts** - Clear memory and reset state
5. **Test after changes** - Verify modifications work
6. **Use health checks** - Already configured in docker-compose.yml
7. **Backup data** - If using database, backup regularly

---

## Quick Reference

### Common Commands
```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Restart
docker-compose restart

# Rebuild
docker-compose up --build

# View logs
docker-compose logs -f

# Clean slate
docker-compose down -v && docker-compose up --build
```

### Health Checks
```bash
# Backend
curl http://localhost:8080/health

# Frontend
curl http://localhost/

# Container status
docker-compose ps
```

### File Locations
```
backend/app.py          - API code
frontend/nginx.conf     - Web server config
docker-compose.yml      - Container orchestration
```

---

Remember: When in doubt, check the logs! 📝
