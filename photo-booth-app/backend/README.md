# PhotoBooth Backend with Supabase

Este backend utiliza Supabase como base de datos y almacenamiento para el sistema PhotoBooth.

## 🚀 Configuración de Supabase

### 1. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto
3. Anota tu `Project URL` y `API Keys`

### 2. Configurar las tablas

1. Ve a la sección **SQL Editor** en tu dashboard de Supabase
2. Copia y pega el contenido del archivo `supabase-schema.sql`
3. Ejecuta el script para crear las tablas necesarias

### 3. Configurar almacenamiento (Storage)

1. Ve a **Storage** en el dashboard de Supabase
2. Crea los siguientes buckets:
   - `photo-booth-images` (público)
   - `layout-templates` (público)  
   - `configuration-backups` (privado)

3. Configura las políticas de acceso:
   - Para `photo-booth-images`: permitir lectura pública y escritura para service role
   - Para `layout-templates`: permitir lectura pública
   - Para `configuration-backups`: solo service role

### 4. Variables de entorno

1. Copia `.env.example` a `.env`
2. Completa las variables con tus credenciales de Supabase:

```bash
SUPABASE_URL=https://tu-project-id.supabase.co
SUPABASE_ANON_KEY=tu-anon-key-aqui
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key-aqui

PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:19006,http://192.168.1.100:19006
```

## 🛠️ Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Construir para producción
npm run build

# Ejecutar en producción
npm start
```

## 📡 API Endpoints

### Configuración
- `GET /config` - Obtener configuración actual
- `PUT /config` - Actualizar configuración
- `POST /config/reset` - Resetear a valores por defecto
- `GET /config/history` - Historial de cambios

### Fotos
- `GET /photos` - Listar fotos
- `GET /photos/:id` - Obtener foto específica
- `POST /photos` - Subir nueva foto
- `DELETE /photos/:id` - Eliminar foto
- `GET /photos/stats` - Estadísticas de almacenamiento

### Sistema
- `GET /health` - Estado del servidor
- `GET /` - Información de la API

## 🗃️ Estructura de datos

### Configuraciones
```typescript
interface PhotoBoothConfig {
  attract: {
    videoUrl: string
    text: string 
    timeoutS: number
  }
  layout: {
    enabledIds: string[]
    defaultId: string
    priceMap: Record<string, number>
  }
  capture: {
    countdownS: number
    maxRetakes: number
  }
  payment: {
    flow: 'pre' | 'post'
    simulationAmount: number
    enabledMethods: string[]
    squareConfig?: object
    stripeConfig?: object
  }
  admin: {
    pinCode: string
    sessionTimeoutMinutes: number
  }
}
```

### Fotos
```typescript
interface PhotoRecord {
  id: string
  filename: string
  original_name: string
  file_path: string
  file_size: number
  mime_type: string
  layout_id?: string
  session_id?: string
  created_at: string
  metadata?: Record<string, any>
}
```

## 🔧 Desarrollo

### Estructura del proyecto
```
src/
├── app.ts              # Aplicación principal Hono
├── index.ts            # Punto de entrada del servidor
├── config/
│   └── index.ts        # Configuración de la aplicación
├── lib/
│   └── supabase.ts     # Cliente de Supabase
├── controllers/        # Controladores de rutas
├── routes/            # Definición de rutas
└── services/          # Lógica de negocio
```

### Scripts disponibles
- `npm run dev` - Desarrollo con recarga automática
- `npm run build` - Compilar TypeScript
- `npm start` - Ejecutar versión compilada
- `npm test` - Ejecutar tests

## 🌐 Integración con Frontend

El backend está configurado para trabajar con el frontend React Native. Asegúrate de que:

1. Las URLs de CORS incluyan tu IP de desarrollo
2. El frontend apunte a la URL correcta del backend
3. Los buckets de Supabase tengan las políticas correctas

## 🚨 Troubleshooting

### Error de conexión a Supabase
- Verifica que las variables de entorno estén correctas
- Asegúrate de que el proyecto de Supabase esté activo
- Verifica que las tablas se hayan creado correctamente

### Errores de CORS
- Agrega tu IP/dominio a `CORS_ORIGIN` en el .env
- En producción, especifica dominios exactos en lugar de `*`

### Problemas de almacenamiento
- Verifica que los buckets de Storage existan
- Comprueba las políticas RLS en las tablas
- Asegúrate de usar el service role key para operaciones del servidor