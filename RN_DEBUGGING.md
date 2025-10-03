# React Native Debugging Guide

## 🔧 Setting up debugging for React Native

### 1. Enable Remote Debugging in Simulator

**For iOS Simulator:**
1. Open the app in iOS Simulator
2. Press `Cmd+D` (or shake the device)
3. Select "Debug" or "Debug with Chrome"
4. This will open Chrome DevTools

**For Android Simulator:**
1. Press `Cmd+M` (or `Ctrl+M` on Windows/Linux)
2. Select "Debug JS Remotely"

### 2. Enable Flipper Debugging (Recommended)

Install Flipper for better debugging:
```bash
# Install Flipper
brew install --cask flipper

# Add Flipper to your project (if not already added)
cd photo-booth-app/frontend
npx react-native install react-native-flipper
```

### 3. Chrome DevTools Debugging

When remote debugging is enabled:
1. Open Chrome and go to `chrome://inspect`
2. Click on "Open dedicated DevTools for Node"
3. Or directly open the URL shown in terminal (usually localhost:8081/debugger-ui)

### 4. VS Code Debugging Setup

Make sure you have these extensions:
- React Native Tools
- Debugger for Chrome

Your VS Code is already configured with the right launch configurations.

### 5. Console Logging for React Native

Use these methods for logging:
```javascript
// Basic console logging (appears in Metro terminal)
console.log('Debug message')
console.warn('Warning message') 
console.error('Error message')

// For object inspection
console.log('Object:', JSON.stringify(object, null, 2))

// Flipper logging (if using Flipper)
import { logger } from 'react-native-logs'
const log = logger.createLogger({ severity: 'debug' })
```

## 🐛 Troubleshooting Breakpoints

### Common Issues:
1. **Breakpoints not hitting in VS Code:**
   - Make sure remote debugging is enabled in simulator
   - Verify source maps are working
   - Try refreshing the app (`Cmd+R` in simulator)

2. **Console.log not showing:**
   - Check Metro bundler terminal output
   - Enable remote debugging to see logs in Chrome DevTools
   - Use `npx react-native log-ios` for native logs

3. **Network requests debugging:**
   - Use Flipper Network plugin
   - Enable Chrome DevTools Network tab (when remote debugging)
   - Check Metro terminal for network request logs

### Metro Bundler Commands:
```bash
# Reset Metro cache
npx react-native start --reset-cache

# Start with specific port
npx react-native start --port 8088
```

## 📱 Simulator Controls

**iOS Simulator:**
- `Cmd+D` - Developer menu
- `Cmd+R` - Reload app
- `Cmd+Shift+H` - Home button
- `Cmd+Shift+H+H` - App switcher

**Debug Menu Options:**
- Debug JS Remotely - Enables Chrome debugging
- Enable Live Reload - Auto refresh on file changes
- Enable Hot Reloading - Faster refresh preserving state
- Toggle Inspector - UI inspection tool

## 🔍 Network Debugging

Your backend logs should appear in:
```bash
# Backend logs
tail -f logs/backend.log

# Frontend Metro logs  
# Watch the Metro bundler terminal
```

## 🚀 Quick Debug Session:

1. **Start services:**
   ```bash
   ./start-dev.sh
   ```

2. **Open simulator and enable debugging:**
   - `Cmd+D` in iOS simulator
   - Select "Debug JS Remotely"

3. **Open Chrome DevTools:**
   - Go to `chrome://inspect`
   - Open dedicated DevTools

4. **Set breakpoints in VS Code:**
   - Your breakpoints should now work!

5. **Watch logs:**
   ```bash
   # In separate terminal
   tail -f logs/backend.log logs/frontend.log
   ```