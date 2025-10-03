# 🐛 Debugging Guide - AdminPinScreen

## 🎯 Configuración Completada

### ✅ Logs Agregados
- **AdminPinScreen.tsx**: Logs detallados en todas las funciones
- **useAdminServices.ts**: Logs de comunicación con backend
- Timestamps y contexto en todos los logs
- Manejo de errores mejorado

### ✅ Configuración de Debug
- VS Code configurado para debugging de React Native
- Scripts de inicio optimizados
- Configuración de breakpoints

## 🔧 Cómo Debuggear

### 1. Para ver Logs:
```bash
# Inicia los servicios
./start-dev.sh

# En otra terminal, ve los logs en tiempo real
tail -f logs/backend.log logs/frontend.log

# O solo logs del Metro bundler (frontend)
# Los logs aparecerán en la terminal donde corre npm run dev
```

### 2. Para usar Breakpoints:

**Opción A: Chrome DevTools (RECOMENDADO)**
1. Inicia la app: `./start-dev.sh`
2. En el simulador: `Cmd+D` → "Debug"
3. Se abrirá Chrome DevTools automáticamente
4. Coloca breakpoints en Chrome DevTools
5. Los breakpoints funcionarán al usar la app

**Opción B: VS Code (Menos reliable para React Native)**
1. Usa la configuración "📱 Debug Frontend (Expo iOS)"
2. Asegúrate que remote debugging esté habilitado
3. Los breakpoints pueden funcionar intermitentemente

### 3. Debugging del AdminPinScreen:

1. **Inicia los servicios:**
   ```bash
   ./start-dev.sh
   ```

2. **Ve los logs en tiempo real:**
   ```bash
   tail -f logs/backend.log
   ```

3. **Abre el simulador y habilita debugging:**
   - En iOS Simulator: `Cmd+D` → "Debug"

4. **Navega a AdminPinScreen y usa el PIN:**
   - Verás logs detallados de cada paso
   - Interacción con backend será visible
   - Errores aparecerán con stack traces

## 📊 Logs que verás:

### En AdminPinScreen:
```
[AdminPinScreen 10:30:15] AdminPinScreen initialized
[AdminPinScreen 10:30:15] Config status changed: { loading: false, error: undefined, hasConfig: true }
[AdminPinScreen 10:30:15] PIN Configuration: { ADMIN_PIN: '****', MAX_ATTEMPTS: 5, LOCKOUT_TIME: 3600 }
[AdminPinScreen 10:30:20] PIN digit entered: 1 Current length: 1
[AdminPinScreen 10:30:21] === PIN SUBMISSION STARTED ===
[AdminPinScreen 10:30:21] PIN length: 4
[AdminPinScreen 10:30:21] Calling validatePin service...
```

### En useAdminServices:
```
[useAdminServices 10:30:21] === PIN VALIDATION STARTED ===
[useAdminServices 10:30:21] Making API call to /admin/validate-pin...
[useAdminServices 10:30:22] API call completed: { duration: '245ms', status: 200 }
[useAdminServices 10:30:22] PIN validation SUCCESS - setting session: {...}
```

### En Backend (logs/backend.log):
```
[2024-09-26 10:30:21] POST /admin/validate-pin
[2024-09-26 10:30:21] PIN validation request received
[2024-09-26 10:30:21] PIN validation successful
```

## 🔍 Debugging Específico de Red:

Si hay problemas de conexión con el backend:

1. **Verifica que el backend esté corriendo:**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Revisa logs de red en los hooks:**
   - Los logs mostrarán si es problema de red o validación

3. **Test manual del endpoint:**
   ```bash
   curl -X POST http://localhost:3000/api/admin/validate-pin \
        -H "Content-Type: application/json" \
        -d '{"pin":"1234"}'
   ```

## 🚨 Solución de Problemas:

### Breakpoints no funcionan:
1. Asegúrate que remote debugging esté habilitado
2. Usa Chrome DevTools en lugar de VS Code
3. Refesca la app con `Cmd+R` en simulator

### Logs no aparecen:
1. Verifica que DEBUG esté en true
2. Mira la terminal del Metro bundler
3. Habilita remote debugging para ver console.log en Chrome

### Backend no responde:
1. Verifica con `curl http://localhost:3000/health`
2. Revisa `logs/backend.log`
3. Reinicia con `./start-dev.sh`

## 📱 Testing del AdminPinScreen:

1. **PIN Correcto (1234):** Deberías ver logs de éxito y navegación
2. **PIN Incorrecto:** Verás logs de fallo y conteo de intentos
3. **Sin conexión:** Verás fallback a validación offline

## 🎯 Próximos Pasos:

Con esta configuración puedes:
- ✅ Ver todos los logs de interacción
- ✅ Hacer debugging paso a paso
- ✅ Monitorear comunicación backend-frontend
- ✅ Debuggear tanto online como offline
- ✅ Detectar problemas de red vs. lógica

¡Tu configuración de debugging está completa y optimizada para desarrollo con simulador de iPad!