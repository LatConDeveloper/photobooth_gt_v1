#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 Photo Booth Development Environment Debug Report${NC}"
echo -e "${YELLOW}================================================${NC}"

# Check directory structure
echo -e "${CYAN}📁 Directory Structure:${NC}"
if [ -d "photo-booth-app/backend" ]; then
    echo -e "${GREEN}✅ Backend directory exists${NC}"
else
    echo -e "${RED}❌ Backend directory missing${NC}"
fi

if [ -d "photo-booth-app/frontend" ]; then
    echo -e "${GREEN}✅ Frontend directory exists${NC}"
else
    echo -e "${RED}❌ Frontend directory missing${NC}"
fi

# Check configuration files
echo -e "\n${CYAN}⚙️  Configuration Files:${NC}"
if [ -f "photo-booth-app/backend/.env" ]; then
    echo -e "${GREEN}✅ Backend .env file exists${NC}"
    echo -e "${BLUE}   Environment variables:${NC}"
    grep -E '^[A-Z_]+=.*' photo-booth-app/backend/.env | sed 's/=.*/=***/' | sed 's/^/   /'
else
    echo -e "${RED}❌ Backend .env file missing${NC}"
fi

if [ -f "photo-booth-app/backend/package.json" ]; then
    echo -e "${GREEN}✅ Backend package.json exists${NC}"
else
    echo -e "${RED}❌ Backend package.json missing${NC}"
fi

if [ -f "photo-booth-app/frontend/package.json" ]; then
    echo -e "${GREEN}✅ Frontend package.json exists${NC}"
else
    echo -e "${RED}❌ Frontend package.json missing${NC}"
fi

# Check dependencies
echo -e "\n${CYAN}📦 Dependencies:${NC}"
if [ -d "photo-booth-app/backend/node_modules" ]; then
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠️  Backend dependencies not installed${NC}"
    echo -e "${BLUE}   Run: cd photo-booth-app/backend && npm install${NC}"
fi

if [ -d "photo-booth-app/frontend/node_modules" ]; then
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend dependencies not installed${NC}"
    echo -e "${BLUE}   Run: cd photo-booth-app/frontend && npm install${NC}"
fi

# Check if ports are in use
echo -e "\n${CYAN}🌐 Port Status:${NC}"
ports=(3000 19000 19001 19002 19006)
port_names=("Backend API" "Expo Metro" "Expo Dev Tools" "Expo Tunnel" "Expo Web")

for i in "${!ports[@]}"; do
    port=${ports[$i]}
    name=${port_names[$i]}
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null; then
        echo -e "${GREEN}✅ Port $port ($name) is in use${NC}"
    else
        echo -e "${YELLOW}⚪ Port $port ($name) is available${NC}"
    fi
done

# Check backend health if running
echo -e "\n${CYAN}🏥 Service Health:${NC}"
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend is responding${NC}"
    backend_response=$(curl -s http://localhost:3000/health)
    echo -e "${BLUE}   Response: $backend_response${NC}"
else
    echo -e "${RED}❌ Backend is not responding (or not running)${NC}"
fi

if curl -s http://localhost:19000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend (Expo Metro) is responding${NC}"
else
    echo -e "${RED}❌ Frontend is not responding (or not running)${NC}"
fi

# Check VS Code configuration
echo -e "\n${CYAN}🔧 VS Code Configuration:${NC}"
if [ -f ".vscode/launch.json" ]; then
    echo -e "${GREEN}✅ Debug configuration exists${NC}"
    debug_configs=$(grep -c '"name":' .vscode/launch.json)
    echo -e "${BLUE}   Available debug configurations: $debug_configs${NC}"
else
    echo -e "${RED}❌ Debug configuration missing${NC}"
fi

if [ -f ".vscode/tasks.json" ]; then
    echo -e "${GREEN}✅ Task configuration exists${NC}"
else
    echo -e "${RED}❌ Task configuration missing${NC}"
fi

if [ -f ".vscode/settings.json" ]; then
    echo -e "${GREEN}✅ Workspace settings exist${NC}"
else
    echo -e "${RED}❌ Workspace settings missing${NC}"
fi

# Check recent logs if they exist
echo -e "\n${CYAN}📋 Recent Logs:${NC}"
if [ -d "logs" ]; then
    if [ -f "logs/backend.log" ]; then
        echo -e "${BLUE}Backend (last 5 lines):${NC}"
        tail -5 logs/backend.log | sed 's/^/   /'
    fi
    
    if [ -f "logs/frontend.log" ]; then
        echo -e "${BLUE}Frontend (last 5 lines):${NC}"
        tail -5 logs/frontend.log | sed 's/^/   /'
    fi
else
    echo -e "${YELLOW}⚪ No logs directory found${NC}"
fi

echo -e "\n${CYAN}🚀 Quick Start Commands:${NC}"
echo -e "${BLUE}   Start both services: ./start-dev.sh${NC}"
echo -e "${BLUE}   Debug this setup:    ./debug-env.sh${NC}"
echo -e "${BLUE}   Install backend:     cd photo-booth-app/backend && npm install${NC}"
echo -e "${BLUE}   Install frontend:    cd photo-booth-app/frontend && npm install${NC}"
echo -e "${BLUE}   Backend only:        cd photo-booth-app/backend && npm run dev${NC}"
echo -e "${BLUE}   Frontend only:       cd photo-booth-app/frontend && npm run dev${NC}"

echo -e "\n${YELLOW}================================================${NC}"