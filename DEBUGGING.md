# Photo Booth - Development & Debugging Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or pnpm package manager
- VS Code with recommended extensions
- Supabase project configured

### Environment Setup
1. Ensure `photo-booth-app/backend/.env` exists with all required variables
2. Install dependencies (automatically checked by start script)
3. Run the debug environment check: `./debug-env.sh`

### Start Both Services
```bash
./start-dev.sh
```

This script will:
- ✅ Check ports availability (3000, 19000, 19001, 19002)
- ✅ Install dependencies if missing
- ✅ Start backend server (localhost:3000)
- ✅ Start frontend Expo with iOS simulator support (localhost:19000)
- ✅ Monitor both services and provide logs
- ✅ Graceful shutdown with Ctrl+C

### Using with iPad Simulator
1. **Start services**: `./start-dev.sh`
2. **Open Simulator**: Launch iPad simulator from Xcode
3. **Connect**: In Expo DevTools, press `i` to open iOS simulator
4. **Install Expo Go**: If not installed, Expo will prompt to install Expo Go app
5. **Scan QR**: Use device camera or Expo Go to scan the QR code

## 🔧 VS Code Debugging Configurations

### Available Debug Configurations:

#### 🖥️ Backend Debugging
1. **🖥️ Debug Backend Server**
   - Direct TypeScript debugging with ts-node
   - Breakpoints work in source files
   - Environment variables loaded from `.env`

2. **🖥️ Debug Backend with Nodemon**
   - Auto-restart on file changes
   - Production-like ts-node-dev setup
   - Hot reload debugging

3. **🧪 Debug Backend Tests**
   - Run backend tests with debugging
   - Test-specific environment setup

#### 📱 Frontend Debugging
4. **📱 Debug Frontend (Expo Web)**
   - Debug Expo web application
   - Browser DevTools integration
   - React component debugging

5. **🧪 Debug Frontend Tests**
   - Run frontend tests with debugging
   - Vitest integration with breakpoints

#### 🚀 Full Stack Debugging
6. **🚀 Debug Full Stack (Backend + Frontend)**
   - Compound configuration
   - Debug both services simultaneously
   - Automatic service coordination

7. **🔗 Debug Backend with Frontend Attach**
   - Start backend first, then attach frontend
   - Perfect for sequential debugging

### How to Use Debug Configurations:
1. Open VS Code
2. Go to Run and Debug view (Ctrl+Shift+D)
3. Select desired configuration from dropdown
4. Press F5 or click "Start Debugging"

## 📋 VS Code Tasks

### Available Tasks:
- **🔨 Build Backend**: Compile TypeScript backend
- **🔨 Build Frontend**: Build Expo web app
- **🧪 Test Backend**: Run backend tests
- **🧪 Test Frontend**: Run frontend tests with UI
- **🧹 Clean Backend**: Remove build artifacts
- **🧹 Clean Frontend**: Clean Expo cache
- **🔍 Lint Backend**: ESLint backend code
- **🔍 Lint Frontend**: ESLint frontend code

### Run Tasks:
- Ctrl+Shift+P → "Tasks: Run Task"
- Select from list of available tasks

## 🐛 Debugging Common Issues

### Backend Issues

#### "Network Error" / Connection Refused
```bash
# Check if backend is running
curl http://localhost:3000/health

# Check backend logs
tail -f logs/backend.log

# Manual start for debugging
cd photo-booth-app/backend
npm run dev
```

#### Environment Variables Missing
```bash
# Verify .env file exists
cat photo-booth-app/backend/.env

# Check required variables
./debug-env.sh
```

#### Database Connection Issues
```bash
# Test Supabase connection
curl http://localhost:3000/health
# Check 'services.supabase' in response
```

### Frontend Issues

#### Expo Not Loading
```bash
# Check Expo status
npx expo doctor

# Clear Expo cache
cd photo-booth-app/frontend
npx expo start --clear

# Check metro bundler
curl http://localhost:19000
```

#### API Connection Issues
```bash
# Verify backend health first
curl http://localhost:3000/health

# Check frontend API configuration
# File: photo-booth-app/frontend/src/config.ts
```

### Full Stack Issues

#### Port Conflicts
```bash
# Check what's using ports
lsof -i :3000
lsof -i :19000
lsof -i :19006

# Kill conflicting processes
kill -9 <PID>
```

## 📊 Monitoring & Logs

### Log Files (when using ./start-dev.sh):
- `logs/backend.log` - Backend server logs
- `logs/frontend.log` - Frontend Expo logs

### Real-time Monitoring:
```bash
# Watch backend logs
tail -f logs/backend.log

# Watch frontend logs  
tail -f logs/frontend.log

# Watch both (in separate terminals)
tail -f logs/*.log
```

### Health Checks:
```bash
# Backend health
curl http://localhost:3000/health

# Frontend status
curl http://localhost:19006

# Environment overview
./debug-env.sh
```

## 🔧 Manual Service Management

### Backend Only:
```bash
cd photo-booth-app/backend
npm run dev
# Runs on http://localhost:3000
```

### Frontend Only:
```bash
cd photo-booth-app/frontend
npx expo start --web
# Web runs on http://localhost:19006
```

### Build for Production:
```bash
# Backend
cd photo-booth-app/backend
npm run build

# Frontend  
cd photo-booth-app/frontend
npx expo build:web
```

## 🛠️ Development Workflow

### Recommended Workflow:
1. **Start**: `./start-dev.sh` for full stack
2. **Debug**: Use VS Code "🚀 Debug Full Stack" configuration
3. **Monitor**: Watch logs with `tail -f logs/*.log`
4. **Test**: Use individual test debug configurations
5. **Build**: Use VS Code tasks for building

### Hot Reload:
- Backend: Automatically restarts on file changes (ts-node-dev)
- Frontend: Hot reload via Expo Metro bundler
- Both: Changes reflect immediately during development

## 🔐 Environment Variables Reference

### Required Backend Environment Variables:
```bash
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Server Configuration
PORT=3000
NODE_ENV=development
BASE_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:19006

# AWS SES (Email)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
FROM_EMAIL=noreply@yourdomain.com
SES_CONFIGURATION_SET=your-config-set

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Application Settings
UPLOAD_LIMIT=10mb
MAX_PHOTOS_PER_SESSION=10
API_SECRET=your-api-secret
ADMIN_PIN=1234
```

## 🎯 Troubleshooting Checklist

### Before Starting Development:
- [ ] Run `./debug-env.sh` to verify environment
- [ ] Check all environment variables are set
- [ ] Verify Supabase connection
- [ ] Ensure ports 3000 and 19006 are available
- [ ] Install VS Code recommended extensions

### When Issues Occur:
- [ ] Check service health endpoints
- [ ] Review recent logs in `logs/` directory  
- [ ] Verify no port conflicts exist
- [ ] Test individual services separately
- [ ] Clear caches and restart services
- [ ] Use VS Code debugger with breakpoints

### Performance Tips:
- Use VS Code tasks for common operations
- Keep logs tail running in separate terminal
- Use compound debug configuration for full-stack development
- Monitor backend health endpoint for service status
- Leverage hot reload for rapid development cycles