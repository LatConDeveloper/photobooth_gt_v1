"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const apiController_1 = require("../controllers/apiController");
const adminController_1 = require("../controllers/adminController");
const api = new hono_1.Hono();
// Layout endpoints
api.get('/layouts', apiController_1.getLayouts);
// Product endpoints  
api.get('/products', apiController_1.getProducts);
// Payment endpoints
api.post('/payments', apiController_1.createPayment);
api.get('/payments/:id', apiController_1.getPayment);
api.put('/payments/:id/status', apiController_1.updatePaymentStatus);
// Admin endpoints (public)
api.post('/admin/validate-pin', adminController_1.validateAdminPin);
api.post('/admin/extend-session', adminController_1.extendAdminSession);
api.get('/admin/session', adminController_1.getAdminSession);
api.post('/admin/logout', adminController_1.logoutAdmin);
// Protected admin routes (require valid session)
// You can add protected routes here that use validateAdminSession middleware
// Webhook endpoint
api.post('/webhook', apiController_1.webhookHandler);
exports.default = api;
