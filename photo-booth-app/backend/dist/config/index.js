"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appConfig = exports.storageBuckets = exports.supabaseConfig = void 0;
// Supabase configuration
exports.supabaseConfig = {
    url: process.env.SUPABASE_URL || 'https://your-project.supabase.co',
    anonKey: process.env.SUPABASE_ANON_KEY || 'your-anon-key',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key'
};
// Storage bucket names
exports.storageBuckets = {
    photos: 'photo-booth-images',
    layouts: 'layout-templates',
    configs: 'configuration-backups'
};
// General app configuration 
exports.appConfig = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || '*',
    maxFileSize: 10 * 1024 * 1024,
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
};
exports.default = {
    supabase: exports.supabaseConfig,
    storage: exports.storageBuckets,
    app: exports.appConfig
};
