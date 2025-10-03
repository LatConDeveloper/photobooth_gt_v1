#!/bin/bash

# Backend Health Check Script
echo "🔍 Checking PhotoBooth Backend Status..."
echo "=================================="

# Check if port 3000 is in use
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "✅ Port 3000 is in use - Backend appears to be running"
    
    # Try to reach the health endpoint
    if curl -s http://localhost:3000/health > /dev/null; then
        echo "✅ Health endpoint responding"
        echo ""
        echo "📊 Backend Health Status:"
        curl -s http://localhost:3000/health | jq . 2>/dev/null || curl -s http://localhost:3000/health
    else
        echo "❌ Health endpoint not responding"
        echo "💡 The backend may be starting up or there could be an issue"
    fi
else
    echo "❌ Port 3000 is not in use - Backend is NOT running"
    echo ""
    echo "🚀 To start the backend:"
    echo "   cd /Users/gerardtoscanoasto/projects/photo_ia/photo-booth-app/backend"
    echo "   npm run dev"
fi

echo ""
echo "📱 Frontend should connect to: http://localhost:3000"
echo "🌐 Available endpoints:"
echo "   - GET /health (health check)"
echo "   - GET /config (configuration)"
echo "   - GET /api/layouts (layouts)"
echo "   - GET /api/products (products)"