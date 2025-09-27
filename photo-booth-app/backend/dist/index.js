"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const node_server_1 = require("@hono/node-server");
const app_1 = __importDefault(require("./app"));
const config_1 = __importDefault(require("./config"));
const port = Number(config_1.default.app.port);
console.log('🚀 Starting PhotoBooth API Server...');
console.log(`📡 Environment: ${config_1.default.app.nodeEnv}`);
console.log(`🔗 Supabase URL: ${config_1.default.supabase.url}`);
(0, node_server_1.serve)({
    fetch: app_1.default.fetch,
    port: port,
}, (info) => {
    console.log(`✅ Server is running on http://localhost:${info.port}`);
    console.log(`🏥 Health check: http://localhost:${info.port}/health`);
    console.log(`📸 Photos API: http://localhost:${info.port}/photos`);
    console.log(`⚙️  Config API: http://localhost:${info.port}/config`);
});
