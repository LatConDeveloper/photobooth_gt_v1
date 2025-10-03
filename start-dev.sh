#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Photo Booth Full Stack Development Environment${NC}"
echo -e "${YELLOW}======================================================${NC}"

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null; then
        echo -e "${RED}❌ Port $port is already in use${NC}"
        return 1
    else
        echo -e "${GREEN}✅ Port $port is available${NC}"
        return 0
    fi
}

# Function to wait for a service to be ready
wait_for_service() {
    local url=$1
    local name=$2
    local max_attempts=30
    local attempt=1
    
    echo -e "${YELLOW}⏳ Waiting for $name to be ready...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ $name is ready!${NC}"
            return 0
        fi
        
        echo -e "${YELLOW}   Attempt $attempt/$max_attempts...${NC}"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}❌ $name failed to start after $max_attempts attempts${NC}"
    return 1
}

# Check if we're in the right directory
if [ ! -d "photo-booth-app" ]; then
    echo -e "${RED}❌ Error: Please run this script from the root project directory${NC}"
    exit 1
fi

# Check required directories
if [ ! -d "photo-booth-app/backend" ] || [ ! -d "photo-booth-app/frontend" ]; then
    echo -e "${RED}❌ Error: Missing backend or frontend directories${NC}"
    exit 1
fi

# Check for required files
if [ ! -f "photo-booth-app/backend/.env" ]; then
    echo -e "${RED}❌ Error: Missing backend/.env file${NC}"
    echo -e "${YELLOW}   Please create backend/.env with required environment variables${NC}"
    exit 1
fi

# Check ports
echo -e "${BLUE}🔍 Checking ports...${NC}"
check_port 3000 || exit 1  # Backend port
check_port 19000 || exit 1 # Expo port
check_port 19001 || exit 1 # Expo dev tools
check_port 19002 || exit 1 # Expo web

# Install dependencies if needed
echo -e "${BLUE}📦 Checking dependencies...${NC}"

if [ ! -d "photo-booth-app/backend/node_modules" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    cd photo-booth-app/backend && npm install && cd ../..
fi

if [ ! -d "photo-booth-app/frontend/node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd photo-booth-app/frontend && npm install && cd ../..
fi

# Create log directory
mkdir -p logs

echo -e "${BLUE}🖥️  Starting Backend Server...${NC}"
cd photo-booth-app/backend
npm run dev > ../../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ../..

# Wait a bit for backend to start
sleep 3

# Check if backend is running
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}❌ Backend failed to start. Check logs/backend.log${NC}"
    exit 1
fi

# Wait for backend to be ready
if wait_for_service "http://localhost:3000/health" "Backend"; then
    echo -e "${BLUE}📱 Starting Frontend (Expo Mobile)...${NC}"
    cd photo-booth-app/frontend
    npm run dev > ../../logs/frontend.log 2>&1 &
    FRONTEND_PID=$!
    cd ../..
    
    # Wait for frontend to be ready
    sleep 8
    if wait_for_service "http://localhost:19000" "Frontend"; then
        echo -e "${GREEN}🎉 Both services are running successfully!${NC}"
        echo -e "${YELLOW}=======================================${NC}"
        echo -e "${GREEN}✅ Backend:  http://localhost:3000${NC}"
        echo -e "${GREEN}✅ Frontend: http://localhost:19000 (Metro)${NC}"
        echo -e "${GREEN}✅ Simulator: Connect iPad simulator to Metro${NC}"
        echo -e "${YELLOW}=======================================${NC}"
        echo -e "${BLUE}📋 Useful commands:${NC}"
        echo -e "   - View backend logs: tail -f logs/backend.log"
        echo -e "   - View frontend logs: tail -f logs/frontend.log"
        echo -e "   - Stop services: kill $BACKEND_PID $FRONTEND_PID"
        echo -e "   - Or press Ctrl+C to stop this script and services"
        echo ""
        
        # Keep script running and monitor processes
        trap 'echo -e "\n${YELLOW}🛑 Stopping services...${NC}"; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0' INT TERM
        
        while kill -0 $BACKEND_PID 2>/dev/null && kill -0 $FRONTEND_PID 2>/dev/null; do
            sleep 1
        done
        
        echo -e "${RED}❌ One or more services stopped unexpectedly${NC}"
        kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    else
        echo -e "${RED}❌ Frontend failed to start${NC}"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
else
    echo -e "${RED}❌ Backend failed to be ready${NC}"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi