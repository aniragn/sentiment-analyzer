#!/bin/bash

# Sentiment Analysis Dashboard - Quick Start Script

echo "🎭 Sentiment Analysis Dashboard - Setup & Start"
echo "================================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "❌ Docker daemon is not running. Please start Docker."
    exit 1
fi

echo "✅ Docker daemon is running"
echo ""

# Check if ports are available
echo "🔍 Checking if required ports (80, 8080) are available..."

if lsof -Pi :80 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 80 is already in use. Please free up this port or modify docker-compose.yml"
    echo "   To find what's using port 80: lsof -i :80"
    exit 1
fi

if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 8080 is already in use. Please free up this port or modify docker-compose.yml"
    echo "   To find what's using port 8080: lsof -i :8080"
    exit 1
fi

echo "✅ Ports 80 and 8080 are available"
echo ""

# Build and start containers
echo "🏗️  Building Docker images (this may take a few minutes)..."
docker-compose build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please check the error messages above."
    exit 1
fi

echo ""
echo "✅ Build completed successfully"
echo ""

echo "🚀 Starting containers..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start containers. Please check the error messages above."
    exit 1
fi

echo ""
echo "✅ Containers started successfully"
echo ""

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 5

# Check backend health
echo "🔍 Checking backend health..."
BACKEND_HEALTH=$(curl -s http://localhost:8080/health 2>/dev/null)

if [ -z "$BACKEND_HEALTH" ]; then
    echo "⚠️  Backend health check failed, but containers are running."
    echo "   It may need a few more seconds to start."
else
    echo "✅ Backend is healthy"
fi

echo ""
echo "================================================"
echo "🎉 Setup Complete!"
echo "================================================"
echo ""
echo "📱 Access the application:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:8080"
echo ""
echo "📚 Quick Commands:"
echo "   View logs:        docker-compose logs -f"
echo "   Stop containers:  docker-compose down"
echo "   Restart:          docker-compose restart"
echo "   Rebuild:          docker-compose up --build"
echo ""
echo "🔍 Container Status:"
docker-compose ps
echo ""
echo "Happy analyzing! 🎭"
