"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationLogsService = exports.photoLinksService = void 0;
const supabase_1 = require("../lib/supabase");
const uuid_1 = require("uuid");
class PhotoLinksService {
    /**
     * Create a new photo link for sharing
     */
    async createPhotoLink(data) {
        try {
            const publicUuid = (0, uuid_1.v4)();
            const expiresAt = data.expires_in_hours ?
                new Date(Date.now() + data.expires_in_hours * 60 * 60 * 1000).toISOString() :
                new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // Default 24 hours
            const photoLink = {
                uuid: publicUuid,
                photo_ids: data.photo_ids,
                session_id: data.session_id,
                layout_id: data.layout_id,
                recipient_email: data.recipient_email,
                recipient_phone: data.recipient_phone,
                delivery_method: data.delivery_method,
                status: 'pending',
                expires_at: expiresAt,
                access_count: 0,
                max_access_count: data.max_access_count || 10,
                metadata: data.metadata || {}
            };
            const { data: insertedData, error } = await supabase_1.supabase
                .from('photo_links')
                .insert([photoLink])
                .select()
                .single();
            if (error) {
                console.error('Error creating photo link:', error);
                return { success: false, error: error.message };
            }
            return { success: true, data: insertedData };
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return { success: false, error: 'Failed to create photo link' };
        }
    }
    /**
     * Get photo link by UUID (for public access)
     */
    async getPhotoLinkByUuid(uuid) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('photo_links')
                .select('*')
                .eq('uuid', uuid)
                .single();
            if (error) {
                if (error.code === 'PGRST116') { // No rows returned
                    return { success: false, error: 'Photo link not found' };
                }
                console.error('Error fetching photo link:', error);
                return { success: false, error: error.message };
            }
            // Check if link is expired
            if (data.expires_at && new Date(data.expires_at) < new Date()) {
                await this.updatePhotoLink(data.id, { status: 'expired' });
                return { success: false, error: 'Photo link has expired' };
            }
            // Check access count
            if (data.access_count >= data.max_access_count) {
                return { success: false, error: 'Photo link access limit exceeded' };
            }
            return { success: true, data };
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return { success: false, error: 'Failed to fetch photo link' };
        }
    }
    /**
     * Track access to photo link
     */
    async trackPhotoLinkAccess(uuid) {
        try {
            const { error } = await supabase_1.supabase.rpc('increment_photo_link_access', {
                link_uuid: uuid
            });
            if (error) {
                console.error('Error tracking photo link access:', error);
                return false;
            }
            return true;
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return false;
        }
    }
    /**
     * Update photo link status
     */
    async updatePhotoLink(id, updates) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('photo_links')
                .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
                .eq('id', id)
                .select()
                .single();
            if (error) {
                console.error('Error updating photo link:', error);
                return { success: false, error: error.message };
            }
            return { success: true, data };
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return { success: false, error: 'Failed to update photo link' };
        }
    }
    /**
     * Get photos associated with a photo link
     */
    async getPhotosForLink(uuid) {
        try {
            // First get the photo link
            const linkResult = await this.getPhotoLinkByUuid(uuid);
            if (!linkResult.success || !linkResult.data) {
                return { success: false, error: linkResult.error };
            }
            // Get the photos
            const { data: photos, error } = await supabase_1.supabase
                .from('photos')
                .select('*')
                .in('id', linkResult.data.photo_ids)
                .order('created_at', { ascending: true });
            if (error) {
                console.error('Error fetching photos for link:', error);
                return { success: false, error: error.message };
            }
            // Track the access
            await this.trackPhotoLinkAccess(uuid);
            return { success: true, photos: photos || [] };
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return { success: false, error: 'Failed to fetch photos' };
        }
    }
    /**
     * Get photo links by session
     */
    async getPhotoLinksBySession(sessionId) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('photo_links')
                .select('*')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: false });
            if (error) {
                console.error('Error fetching photo links by session:', error);
                return [];
            }
            return data || [];
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return [];
        }
    }
    /**
     * Clean up expired links
     */
    async cleanupExpiredLinks() {
        try {
            const { data, error } = await supabase_1.supabase
                .from('photo_links')
                .update({ status: 'expired' })
                .lt('expires_at', new Date().toISOString())
                .neq('status', 'expired')
                .select('id');
            if (error) {
                console.error('Error cleaning up expired links:', error);
                return 0;
            }
            return data?.length || 0;
        }
        catch (error) {
            console.error('Photo links service error:', error);
            return 0;
        }
    }
}
class NotificationLogsService {
    /**
     * Log a notification attempt
     */
    async logNotification(data) {
        try {
            const { data: insertedData, error } = await supabase_1.supabase
                .from('notification_logs')
                .insert([data])
                .select()
                .single();
            if (error) {
                console.error('Error logging notification:', error);
                return null;
            }
            return insertedData;
        }
        catch (error) {
            console.error('Notification logs service error:', error);
            return null;
        }
    }
    /**
     * Update notification status
     */
    async updateNotificationStatus(id, status, providerId, providerResponse, errorMessage) {
        try {
            const updates = { status };
            if (providerId)
                updates.provider_id = providerId;
            if (providerResponse)
                updates.provider_response = providerResponse;
            if (errorMessage)
                updates.error_message = errorMessage;
            if (status === 'sent')
                updates.sent_at = new Date().toISOString();
            if (status === 'delivered')
                updates.delivered_at = new Date().toISOString();
            const { error } = await supabase_1.supabase
                .from('notification_logs')
                .update(updates)
                .eq('id', id);
            if (error) {
                console.error('Error updating notification status:', error);
                return false;
            }
            return true;
        }
        catch (error) {
            console.error('Notification logs service error:', error);
            return false;
        }
    }
    /**
     * Get notification logs for a photo link
     */
    async getLogsForPhotoLink(photoLinkId) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('notification_logs')
                .select('*')
                .eq('photo_link_id', photoLinkId)
                .order('created_at', { ascending: false });
            if (error) {
                console.error('Error fetching notification logs:', error);
                return [];
            }
            return data || [];
        }
        catch (error) {
            console.error('Notification logs service error:', error);
            return [];
        }
    }
}
// Export service instances
exports.photoLinksService = new PhotoLinksService();
exports.notificationLogsService = new NotificationLogsService();
