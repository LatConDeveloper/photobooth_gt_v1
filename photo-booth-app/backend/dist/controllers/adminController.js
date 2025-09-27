"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutAdmin = exports.getAdminSession = exports.validateAdminSession = exports.extendAdminSession = exports.validateAdminPin = void 0;
const configService_1 = require("../services/configService");
const uuid_1 = require("uuid");
// Simple in-memory session store (in production, use Redis or database)
const activeSessions = new Map();
// Clean up expired sessions every 5 minutes
setInterval(() => {
    const now = new Date();
    for (const [sessionId, session] of activeSessions.entries()) {
        if (session.expiresAt < now) {
            activeSessions.delete(sessionId);
        }
    }
}, 5 * 60 * 1000);
/**
 * Validate admin PIN
 * POST /admin/validate-pin
 */
const validateAdminPin = async (c) => {
    try {
        const { pin } = await c.req.json();
        if (!pin || typeof pin !== 'string') {
            return c.json({
                success: false,
                error: 'PIN is required'
            }, 400);
        }
        // Get current configuration to check admin PIN
        const config = await configService_1.configService.get();
        const adminPin = config?.admin?.pinCode || '1234';
        if (pin === adminPin) {
            // Create new sessionj
            const sessionId = (0, uuid_1.v4)();
            const sessionTimeoutMinutes = config?.admin?.sessionTimeoutMinutes || 30;
            const now = new Date();
            const expiresAt = new Date();
            expiresAt.setMinutes(expiresAt.getMinutes() + sessionTimeoutMinutes);
            activeSessions.set(sessionId, {
                sessionId,
                createdAt: now,
                expiresAt,
                lastActivity: now
            });
            return c.json({
                success: true,
                data: {
                    sessionId,
                    expiresAt: expiresAt.toISOString(),
                    message: 'PIN validated successfully'
                }
            });
        }
        else {
            // Log failed attempt (you might want to implement rate limiting here)
            console.log(`Failed admin PIN attempt at ${new Date().toISOString()}`);
            return c.json({
                success: false,
                error: 'Invalid PIN'
            }, 401);
        }
    }
    catch (error) {
        console.error('Admin PIN validation error:', error);
        return c.json({
            success: false,
            error: 'Internal server error'
        }, 500);
    }
};
exports.validateAdminPin = validateAdminPin;
/**
 * Extend admin session
 * POST /admin/extend-session
 */
const extendAdminSession = async (c) => {
    try {
        const { sessionId } = await c.req.json();
        if (!sessionId || typeof sessionId !== 'string') {
            return c.json({
                success: false,
                error: 'Session ID is required'
            }, 400);
        }
        const session = activeSessions.get(sessionId);
        if (!session) {
            return c.json({
                success: false,
                error: 'Session not found'
            }, 404);
        }
        const now = new Date();
        // Check if session is expired
        if (session.expiresAt < now) {
            activeSessions.delete(sessionId);
            return c.json({
                success: false,
                error: 'Session expired'
            }, 401);
        }
        // Get session timeout from config
        const config = await configService_1.configService.get();
        const sessionTimeoutMinutes = config?.admin?.sessionTimeoutMinutes || 30;
        // Extend session
        const newExpiresAt = new Date();
        newExpiresAt.setMinutes(newExpiresAt.getMinutes() + sessionTimeoutMinutes);
        session.expiresAt = newExpiresAt;
        session.lastActivity = now;
        return c.json({
            success: true,
            data: {
                sessionId,
                expiresAt: newExpiresAt.toISOString(),
                message: 'Session extended successfully'
            }
        });
    }
    catch (error) {
        console.error('Admin session extension error:', error);
        return c.json({
            success: false,
            error: 'Internal server error'
        }, 500);
    }
};
exports.extendAdminSession = extendAdminSession;
/**
 * Validate admin session (middleware)
 */
const validateAdminSession = async (c, next) => {
    try {
        const sessionId = c.req.header('x-admin-session-id');
        if (!sessionId) {
            return c.json({
                success: false,
                error: 'Admin session required'
            }, 401);
        }
        const session = activeSessions.get(sessionId);
        if (!session) {
            return c.json({
                success: false,
                error: 'Invalid session'
            }, 401);
        }
        const now = new Date();
        // Check if session is expired
        if (session.expiresAt < now) {
            activeSessions.delete(sessionId);
            return c.json({
                success: false,
                error: 'Session expired'
            }, 401);
        }
        // Update last activity
        session.lastActivity = now;
        // Add session info to context
        c.set('adminSession', session);
        await next();
    }
    catch (error) {
        console.error('Admin session validation error:', error);
        return c.json({
            success: false,
            error: 'Internal server error'
        }, 500);
    }
};
exports.validateAdminSession = validateAdminSession;
/**
 * Get admin session info
 * GET /admin/session
 */
const getAdminSession = async (c) => {
    try {
        const sessionId = c.req.header('x-admin-session-id');
        if (!sessionId) {
            return c.json({
                success: false,
                error: 'No session ID provided'
            }, 400);
        }
        const session = activeSessions.get(sessionId);
        if (!session) {
            return c.json({
                success: false,
                error: 'Session not found'
            }, 404);
        }
        const now = new Date();
        // Check if session is expired
        if (session.expiresAt < now) {
            activeSessions.delete(sessionId);
            return c.json({
                success: false,
                error: 'Session expired'
            }, 401);
        }
        const timeRemaining = Math.floor((session.expiresAt.getTime() - now.getTime()) / 1000);
        return c.json({
            success: true,
            data: {
                sessionId: session.sessionId,
                createdAt: session.createdAt.toISOString(),
                expiresAt: session.expiresAt.toISOString(),
                lastActivity: session.lastActivity.toISOString(),
                timeRemaining // in seconds
            }
        });
    }
    catch (error) {
        console.error('Get admin session error:', error);
        return c.json({
            success: false,
            error: 'Internal server error'
        }, 500);
    }
};
exports.getAdminSession = getAdminSession;
/**
 * Logout admin session
 * POST /admin/logout
 */
const logoutAdmin = async (c) => {
    try {
        const sessionId = c.req.header('x-admin-session-id');
        if (!sessionId) {
            return c.json({
                success: false,
                error: 'No session ID provided'
            }, 400);
        }
        const session = activeSessions.get(sessionId);
        if (session) {
            activeSessions.delete(sessionId);
        }
        return c.json({
            success: true,
            data: {
                message: 'Logged out successfully'
            }
        });
    }
    catch (error) {
        console.error('Admin logout error:', error);
        return c.json({
            success: false,
            error: 'Internal server error'
        }, 500);
    }
};
exports.logoutAdmin = logoutAdmin;
