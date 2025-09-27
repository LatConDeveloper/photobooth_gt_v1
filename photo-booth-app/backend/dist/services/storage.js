"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePhoto = exports.getPhotoUrl = exports.uploadPhoto = exports.storageService = exports.SupabaseStorageService = void 0;
const supabase_1 = require("../lib/supabase");
const config_1 = __importDefault(require("../config"));
const uuid_1 = require("uuid");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class SupabaseStorageService {
    constructor() {
        this.bucket = config_1.default.storage.photos;
    }
    async uploadPhoto(filePath, metadata) {
        try {
            // Read file
            const fileBuffer = fs_1.default.readFileSync(filePath);
            const fileExtension = path_1.default.extname(metadata.originalName);
            const filename = `${(0, uuid_1.v4)()}${fileExtension}`;
            const storagePath = `photos/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${filename}`;
            // Upload to Supabase Storage
            const { data: uploadData, error: uploadError } = await supabase_1.supabase.storage
                .from(this.bucket)
                .upload(storagePath, fileBuffer, {
                contentType: this.getMimeType(fileExtension),
                duplex: 'half'
            });
            if (uploadError) {
                throw new Error(`Upload failed: ${uploadError.message}`);
            }
            // Get public URL
            const { data: publicUrlData } = supabase_1.supabase.storage
                .from(this.bucket)
                .getPublicUrl(storagePath);
            // Save record to database
            const photoRecord = {
                id: (0, uuid_1.v4)(),
                filename,
                original_name: metadata.originalName,
                file_path: storagePath,
                file_size: fileBuffer.length,
                mime_type: this.getMimeType(fileExtension),
                layout_id: metadata.layoutId,
                session_id: metadata.sessionId,
                metadata: {
                    filters: metadata.filters,
                    uploadedAt: new Date().toISOString()
                }
            };
            const { data: dbData, error: dbError } = await supabase_1.supabase
                .from('photos')
                .insert([photoRecord])
                .select();
            if (dbError) {
                // If database insert fails, try to cleanup uploaded file
                await this.deleteFile(storagePath);
                throw new Error(`Database insert failed: ${dbError.message}`);
            }
            return {
                success: true,
                data: {
                    id: photoRecord.id,
                    filename,
                    publicUrl: publicUrlData.publicUrl,
                    filePath: storagePath
                }
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown upload error'
            };
        }
    }
    async getPhoto(photoId) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('photos')
                .select('*')
                .eq('id', photoId)
                .single();
            if (error) {
                throw new Error(`Failed to get photo: ${error.message}`);
            }
            return data;
        }
        catch (error) {
            console.error('Get photo error:', error);
            return null;
        }
    }
    async getPhotosBySession(sessionId) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('photos')
                .select('*')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: false });
            if (error) {
                throw new Error(`Failed to get photos: ${error.message}`);
            }
            return data || [];
        }
        catch (error) {
            console.error('Get session photos error:', error);
            return [];
        }
    }
    async getPhotoUrl(photoId) {
        try {
            const photo = await this.getPhoto(photoId);
            if (!photo)
                return null;
            const { data } = supabase_1.supabase.storage
                .from(this.bucket)
                .getPublicUrl(photo.file_path);
            return data.publicUrl;
        }
        catch (error) {
            console.error('Get photo URL error:', error);
            return null;
        }
    }
    async deletePhoto(photoId) {
        try {
            const photo = await this.getPhoto(photoId);
            if (!photo)
                return false;
            // Delete from storage
            const { error: storageError } = await supabase_1.supabase.storage
                .from(this.bucket)
                .remove([photo.file_path]);
            if (storageError) {
                console.error('Storage delete error:', storageError);
            }
            // Delete from database
            const { error: dbError } = await supabase_1.supabase
                .from('photos')
                .delete()
                .eq('id', photoId);
            if (dbError) {
                throw new Error(`Database delete failed: ${dbError.message}`);
            }
            return true;
        }
        catch (error) {
            console.error('Delete photo error:', error);
            return false;
        }
    }
    async deleteFile(filePath) {
        try {
            await supabase_1.supabase.storage
                .from(this.bucket)
                .remove([filePath]);
        }
        catch (error) {
            console.error('File cleanup failed:', error);
        }
    }
    getMimeType(extension) {
        const mimeTypes = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.webp': 'image/webp',
            '.gif': 'image/gif'
        };
        return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
    }
    // Utility method to get storage stats
    async getStorageStats() {
        try {
            const { data: photos, error } = await supabase_1.supabase
                .from('photos')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(10);
            if (error)
                throw error;
            const { count } = await supabase_1.supabase
                .from('photos')
                .select('*', { count: 'exact', head: true });
            const totalSize = photos?.reduce((sum, photo) => sum + (photo.file_size || 0), 0) || 0;
            return {
                totalPhotos: count || 0,
                totalSize,
                recentPhotos: photos || []
            };
        }
        catch (error) {
            console.error('Get storage stats error:', error);
            return {
                totalPhotos: 0,
                totalSize: 0,
                recentPhotos: []
            };
        }
    }
}
exports.SupabaseStorageService = SupabaseStorageService;
// Export singleton instance
exports.storageService = new SupabaseStorageService();
// Legacy exports for backward compatibility
exports.uploadPhoto = exports.storageService.uploadPhoto.bind(exports.storageService);
exports.getPhotoUrl = exports.storageService.getPhotoUrl.bind(exports.storageService);
exports.deletePhoto = exports.storageService.deletePhoto.bind(exports.storageService);
