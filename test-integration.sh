#!/bin/bash

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🧪 Testing Full Stack Integration${NC}"
echo -e "${YELLOW}=================================${NC}"

# Test Backend Health
echo -e "${BLUE}🔍 Testing Backend Health...${NC}"
BACKEND_RESPONSE=$(curl -s -w "%{http_code}" http://localhost:3000/health)
HTTP_CODE="${BACKEND_RESPONSE: -3}"
BODY="${BACKEND_RESPONSE%???}"

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Backend health check passed${NC}"
    echo -e "${BLUE}   Response: $BODY${NC}"
else
    echo -e "${RED}❌ Backend health check failed (HTTP $HTTP_CODE)${NC}"
    exit 1
fi

# Test Backend API Endpoints
echo -e "\n${BLUE}🔍 Testing Backend API Endpoints...${NC}"

# Test config endpoint
CONFIG_RESPONSE=$(curl -s -w "%{http_code}" http://localhost:3000/config)
CONFIG_HTTP_CODE="${CONFIG_RESPONSE: -3}"
if [ "$CONFIG_HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Config endpoint accessible${NC}"
else
    echo -e "${RED}❌ Config endpoint failed (HTTP $CONFIG_HTTP_CODE)${NC}"
fi

# Test admin PIN endpoint
echo -e "\n${BLUE}🔍 Testing Admin PIN endpoint...${NC}"
PIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d '{"pin":"1234"}' -w "%{http_code}" http://localhost:3000/api/admin/validate-pin)
PIN_HTTP_CODE="${PIN_RESPONSE: -3}"
if [ "$PIN_HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Admin PIN endpoint working${NC}"
else
    echo -e "${YELLOW}⚠️  Admin PIN endpoint returned HTTP $PIN_HTTP_CODE${NC}"
fi

# Test Frontend if running
echo -e "\n${BLUE}🔍 Testing Frontend...${NC}"
if curl -s http://localhost:19006 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend is accessible${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend not yet ready (still starting up...)${NC}"
fi

# Test Database Connection via API
echo -e "\n${BLUE}🔍 Testing Database Connection...${NC}"
DB_TEST=$(echo "$BODY" | grep -o '"supabase":"[^"]*"' | cut -d'"' -f4)
if [ "$DB_TEST" = "connected" ]; then
    echo -e "${GREEN}✅ Database connection successful${NC}"
else
    echo -e "${RED}❌ Database connection failed${NC}"
fi

echo -e "\n${YELLOW}=================================${NC}"
echo -e "${GREEN}🎉 Integration test completed!${NC}"

# Show running services
echo -e "\n${BLUE}📋 Active Services:${NC}"
echo -e "   Backend:  http://localhost:3000"
echo -e "   Frontend: http://localhost:19006"
echo -e "   Health:   http://localhost:3000/health"
echo -e "   Admin:    http://localhost:19006 (PIN: 1234)"