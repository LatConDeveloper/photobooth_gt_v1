"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStorageStatsController = exports.deletePhotoController = exports.getPhotoController = exports.getPhotosController = exports.uploadPhotoController = void 0;
const storage_1 = require("../services/storage");
const uuid_1 = require("uuid");
const uploadPhotoController = async (c) => {
    try {
        const formData = await c.req.formData();
        const file = formData.get('photo');
        const sessionId = formData.get('sessionId');
        const layoutId = formData.get('layoutId');
        if (!file) {
            return c.json({ success: false, error: 'No file provided' }, 400);
        }
        // Create temporary file path
        const buffer = await file.arrayBuffer();
        const tempPath = `/tmp/${(0, uuid_1.v4)()}_${file.name}`;
        // Save buffer to temporary file (in a real app, you might use a different approach)
        const fs = await Promise.resolve().then(() => __importStar(require('fs')));
        fs.writeFileSync(tempPath, Buffer.from(buffer));
        const result = await storage_1.storageService.uploadPhoto(tempPath, {
            originalName: file.name,
            sessionId: sessionId || undefined,
            layoutId: layoutId || undefined
        });
        // Cleanup temp file
        fs.unlinkSync(tempPath);
        if (result.success) {
            return c.json({
                success: true,
                message: 'Photo uploaded successfully',
                data: result.data
            }, 201);
        }
        else {
            return c.json({
                success: false,
                error: result.error
            }, 500);
        }
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return c.json({
            success: false,
            message: 'Error uploading photo',
            error: errorMessage
        }, 500);
    }
};
exports.uploadPhotoController = uploadPhotoController;
const getPhotosController = async (c) => {
    try {
        const sessionId = c.req.query('sessionId');
        const limit = parseInt(c.req.query('limit') || '20');
        const offset = parseInt(c.req.query('offset') || '0');
        let photos;
        if (sessionId) {
            photos = await storage_1.storageService.getPhotosBySession(sessionId);
        }
        else {
            // For now, get recent photos - in a full implementation, you'd add pagination
            const stats = await storage_1.storageService.getStorageStats();
            photos = stats.recentPhotos.slice(offset, offset + limit);
        }
        return c.json({
            success: true,
            data: photos,
            count: photos.length
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return c.json({
            success: false,
            message: 'Error retrieving photos',
            error: errorMessage
        }, 500);
    }
};
exports.getPhotosController = getPhotosController;
const getPhotoController = async (c) => {
    try {
        const photoId = c.req.param('id');
        if (!photoId) {
            return c.json({ success: false, error: 'Photo ID required' }, 400);
        }
        const photo = await storage_1.storageService.getPhoto(photoId);
        if (!photo) {
            return c.json({ success: false, error: 'Photo not found' }, 404);
        }
        return c.json({
            success: true,
            data: photo
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return c.json({
            success: false,
            error: errorMessage
        }, 500);
    }
};
exports.getPhotoController = getPhotoController;
const deletePhotoController = async (c) => {
    try {
        const photoId = c.req.param('id');
        if (!photoId) {
            return c.json({ success: false, error: 'Photo ID required' }, 400);
        }
        const success = await storage_1.storageService.deletePhoto(photoId);
        if (success) {
            return c.json({
                success: true,
                message: 'Photo deleted successfully'
            });
        }
        else {
            return c.json({ success: false, error: 'Photo not found or delete failed' }, 404);
        }
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return c.json({
            success: false,
            error: errorMessage
        }, 500);
    }
};
exports.deletePhotoController = deletePhotoController;
const getStorageStatsController = async (c) => {
    try {
        const stats = await storage_1.storageService.getStorageStats();
        return c.json({
            success: true,
            data: stats
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return c.json({
            success: false,
            error: errorMessage
        }, 500);
    }
};
exports.getStorageStatsController = getStorageStatsController;
