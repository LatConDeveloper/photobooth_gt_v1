"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const logger_1 = require("hono/logger");
const cors_1 = require("hono/cors");
const photos_1 = __importDefault(require("./routes/photos"));
const config_1 = __importDefault(require("./routes/config"));
const api_1 = __importDefault(require("./routes/api"));
const share_1 = require("./routes/share");
const supabase_1 = require("./lib/supabase");
const app = new hono_1.Hono();
// Middleware
app.use((0, logger_1.logger)());
app.use((0, cors_1.cors)({
    origin: ['http://localhost:19006', 'http://192.168.1.100:19006', 'http://localhost:3000'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization']
}));
// Health check endpoint
app.get('/health', async (c) => {
    const supabaseConnected = await (0, supabase_1.testConnection)();
    return c.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
            supabase: supabaseConnected ? 'connected' : 'disconnected'
        }
    });
});
// Routes
app.route('/photos', photos_1.default);
app.route('/config', config_1.default);
app.route('/api', api_1.default);
app.route('/share', share_1.share);
// Root endpoint
app.get('/', (c) => {
    return c.json({
        message: 'PhotoBooth API Server',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            photos: '/photos',
            config: '/config',
            api: '/api',
            share: '/share'
        }
    });
});
exports.default = app;
