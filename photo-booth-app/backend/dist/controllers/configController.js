"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfigurationHistory = exports.resetConfiguration = exports.updateConfiguration = exports.getConfiguration = void 0;
const configService_1 = require("../services/configService");
const getConfiguration = async (c) => {
    try {
        const config = await configService_1.configService.get();
        return c.json({
            success: true,
            data: config,
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        return c.json({
            success: false,
            error: 'Failed to retrieve configuration'
        }, 500);
    }
};
exports.getConfiguration = getConfiguration;
const updateConfiguration = async (c) => {
    try {
        const updates = await c.req.json();
        const result = await configService_1.configService.update(updates);
        return c.json({
            success: true,
            data: result,
            message: 'Configuration updated successfully',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update configuration';
        return c.json({
            success: false,
            error: errorMessage
        }, 400);
    }
};
exports.updateConfiguration = updateConfiguration;
const resetConfiguration = async (c) => {
    try {
        const result = await configService_1.configService.reset();
        return c.json({
            success: true,
            data: result,
            message: 'Configuration reset to defaults',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        return c.json({
            success: false,
            error: 'Failed to reset configuration'
        }, 500);
    }
};
exports.resetConfiguration = resetConfiguration;
const getConfigurationHistory = async (c) => {
    try {
        const limit = c.req.query('limit') ? parseInt(c.req.query('limit')) : 50;
        const history = await configService_1.configService.getHistory(limit);
        return c.json({
            success: true,
            data: history,
            count: history.length,
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        return c.json({
            success: false,
            error: 'Failed to retrieve configuration history'
        }, 500);
    }
};
exports.getConfigurationHistory = getConfigurationHistory;
