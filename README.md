# 📸 PhotoBooth Kiosk App - MVP

Una aplicación completa de PhotoBooth tipo kiosco con capacidades offline/online, configuración centralizada y sistema de pago integrado.

## 🚀 Características Principales

### ✨ MVP Implementado
- **🎯 Sistema de Configuración Centralizada** - Configuración desde base de datos con fallback offline
- **📱 Interfaz de Usuario Reactiva** - Actualización inmediata de UI sin reiniciar
- **💾 Operación Offline** - Funciona sin conexión usando cache local
- **🔧 Panel de Administración** - Configuración completa desde la app
- **📷 Captura Multi-layout** - Múltiples formatos de foto (strip, collage)
- **💳 Sistema de Pago** - Integración con Square, Stripe y simulación
- **📧 Entrega Digital** - Email, SMS, QR y AirDrop
- **🖨️ Impresión** - Detección automática de impresora
- **🎨 Templates Personalizables** - Marcos y filtros aplicables

## 🏗️ Arquitectura

### Backend (Node.js + TypeScript)
```
/photo-booth-app/backend/
├── src/
│   ├── controllers/      # API endpoints
│   ├── services/        # Business logic
│   ├── middleware/      # Auth & validation
│   ├── routes/         # Route definitions
│   └── types/          # TypeScript types
├── package.json
└── tsconfig.json
```

### Frontend (React Native + Expo)
```
/photo-booth-app/frontend/
├── src/
│   ├── components/      # UI components
│   ├── screens/        # App screens
│   ├── hooks/          # Custom hooks
│   ├── services/       # API & cache services
│   ├── types/          # TypeScript types
│   └── utils/          # Helper functions
├── App.tsx
├── package.json
└── tsconfig.json
```

### Shared Types
```
/photo-booth-app/shared/
└── src/types/           # Shared TypeScript definitions
```

## 🔧 Sistema de Configuración MVP

### Características Implementadas
- **🌐 Configuración Online/Offline**: Carga desde servidor con fallback a cache local
- **⚡ Actualizaciones Reactivas**: Cambios se reflejan inmediatamente en toda la UI
- **🔄 Sincronización Inteligente**: Queue de cambios offline que se sincronizan al reconectar
- **🛡️ Recuperación de Errores**: Retry automático con exponential backoff
- **📊 Estado de Conexión**: Indicadores visuales del estado de conectividad

### Archivos Clave
- `src/services/configService.ts` - Servicio principal de configuración
- `src/services/configCache.ts` - Cache local con AsyncStorage
- `src/hooks/useConfig_new.ts` - Hook reactivo para configuración
- `src/components/ConfigInitializer.tsx` - Inicializador de la app
- `src/components/ConnectionStatus.tsx` - Indicador de estado

## 🎛️ Configuraciones Disponibles

### Attract Screen
- `attract.text` - Texto del llamado a la acción
- `attract.timeoutS` - Timeout de inactividad
- `attract.videoUrl` - Video de fondo

### Captura
- `capture.countdownS` - Countdown entre fotos
- `capture.maxRetakes` - Número máximo de reintentros

### Layouts
- `layout.enabledIds[]` - Layouts disponibles
- `layout.defaultId` - Layout por defecto
- `layout.priceMap{}` - Precios por layout

### Pagos
- `payment.flow` - Flujo: "pre" o "post"
- `payment.simulationAmount` - Cantidad para demo (ej: 0.01)
- `payment.enabledMethods[]` - Métodos habilitados

### Entrega
- `delivery.channels[]` - Canales: email, sms, qr, airdrop
- `delivery.autoSendOnPrint` - Auto-envío con impresión

### Admin
- `admin.pinCode` - PIN de acceso admin
- `admin.sessionTimeoutMinutes` - Timeout de sesión admin

## 🚀 Guía de Desarrollo

### Prerequisitos
- Node.js 16+
- npm o yarn
- Expo CLI
- Git

### Instalación
```bash
# Clonar repositorio
git clone <tu-repo-url>
cd photo_ia

# Instalar dependencias
npm run install-dependencies
# O manualmente:
cd photo-booth-app/backend && npm install
cd ../frontend && npm install
```

### Desarrollo
```bash
# Iniciar backend
npm run dev:backend

# Iniciar frontend (en otra terminal)
npm run dev:frontend

# O usar tareas de VS Code:
# - 🚀 Start Backend Dev
# - 📱 Start Frontend Dev
```

### Build
```bash
# Build backend
npm run build:backend

# Build frontend
npm run build:frontend
```

### Testing
```bash
# Tests backend
npm run test:backend

# Tests frontend
npm run test:frontend

# Linting
npm run lint:backend
npm run lint:frontend
```

## 📱 Flujo de Usuario

1. **Attract Screen** - Pantalla de inicio con video/imagen
2. **Layout Selection** - Elegir formato de fotos
3. **Camera/Capture** - Tomar fotos con countdown
4. **Template** - Aplicar marcos y filtros
5. **Product Selection** - Elegir digital/impreso
6. **Delivery Selection** - Capturar email/teléfono
7. **Checkout** - Revisar orden y precios
8. **Payment** - Procesar pago
9. **Success** - Confirmación y entrega

## 🔧 Administración

### Acceso Admin
1. Tocar 5 veces la esquina inferior derecha
2. Ingresar PIN (configurable)
3. Acceder al panel de configuración

### Configuraciones Admin
- Habilitar/deshabilitar layouts
- Modificar precios
- Configurar métodos de pago
- Ajustar timeouts
- Subir templates personalizados
- Ver estado de conectividad

## 🐳 Docker

El proyecto incluye configuración Docker para despliegue:

```bash
cd photo-booth-app/docker
docker-compose up -d
```

## 📊 Monitoring

- Logs disponibles en `/logs/`
- Estado de servicios en panel admin
- Health checks automáticos
- Telemetría de eventos de usuario

## 🛠️ Scripts Útiles

- `start-dev.sh` - Iniciar desarrollo completo
- `debug-env.sh` - Debugging de environment
- `test-integration.sh` - Tests de integración
- `check-backend.sh` - Verificar estado del backend

## 📚 Documentación

- `/docs/AI Feed (1).txt` - User stories completas
- `/docs/PhotoBooth User Stories.txt` - Historias de usuario
- `DEBUGGING.md` - Guía de debugging
- `RN_DEBUGGING.md` - Debugging React Native

## 🔮 Roadmap M1

- **Integración AI** - Detección de poses, mejoras automáticas
- **Boomerang/Video** - Captura de videos cortos
- **Analytics Avanzados** - Dashboard de métricas
- **Multi-idioma** - Soporte para múltiples idiomas
- **Temas Personalizables** - UI adaptable por evento

## 🤝 Contribuir

1. Fork el proyecto
2. Crear feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

[Especificar licencia]

## 👥 Equipo

- **Development** - Tu equipo
- **Design** - Tu equipo
- **QA** - Tu equipo

---

**Status**: ✅ MVP Ready for IAAPA Tradeshow