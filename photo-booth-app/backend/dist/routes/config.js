"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const configController_1 = require("../controllers/configController");
const config = new hono_1.Hono();
// GET /config - Get current configuration
config.get('/', configController_1.getConfiguration);
// PUT /config - Update configuration (full or partial)
config.put('/', configController_1.updateConfiguration);
// POST /config/reset - Reset configuration to defaults
config.post('/reset', configController_1.resetConfiguration);
// GET /config/history - Get configuration change history (for admin audit)
config.get('/history', configController_1.getConfigurationHistory);
exports.default = config;
