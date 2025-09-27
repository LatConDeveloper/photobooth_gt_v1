"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.share = void 0;
const hono_1 = require("hono");
const photoLinksService_1 = require("../services/photoLinksService");
const notificationService_1 = require("../services/notificationService");
const supabase_1 = require("../lib/supabase");
const share = new hono_1.Hono();
exports.share = share;
/**
 * Create a new photo sharing link
 * POST /share
 */
share.post('/', async (c) => {
    try {
        const body = await c.req.json();
        const { photo_ids, recipient_email, recipient_phone, delivery_method, session_id, expires_in_hours = 24, max_access_count = 10 } = body;
        // Validate required fields
        if (!photo_ids || !Array.isArray(photo_ids) || photo_ids.length === 0) {
            return c.json({ success: false, error: 'Photo IDs are required' }, 400);
        }
        if (!delivery_method || !['email', 'sms', 'both'].includes(delivery_method)) {
            return c.json({ success: false, error: 'Valid delivery method required (email, sms, or both)' }, 400);
        }
        // Validate delivery method requirements
        if ((delivery_method === 'email' || delivery_method === 'both') && !recipient_email) {
            return c.json({ success: false, error: 'Email address required for email delivery' }, 400);
        }
        if ((delivery_method === 'sms' || delivery_method === 'both') && !recipient_phone) {
            return c.json({ success: false, error: 'Phone number required for SMS delivery' }, 400);
        }
        // Verify photos exist
        const { data: photos, error: photosError } = await supabase_1.supabase
            .from('photos')
            .select('id, file_name, created_at')
            .in('id', photo_ids);
        if (photosError) {
            console.error('Photo verification error:', photosError);
            return c.json({ success: false, error: 'Failed to verify photos' }, 500);
        }
        if (!photos || photos.length !== photo_ids.length) {
            return c.json({ success: false, error: 'Some photos not found' }, 404);
        }
        // Calculate expiration date
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expires_in_hours);
        // Create photo link
        const photoLinkResult = await photoLinksService_1.photoLinksService.createPhotoLink({
            photo_ids,
            recipient_email,
            recipient_phone,
            delivery_method,
            session_id,
            expires_in_hours,
            max_access_count
        });
        if (!photoLinkResult.success || !photoLinkResult.data) {
            return c.json({
                success: false,
                error: photoLinkResult.error || 'Failed to create photo link'
            }, 500);
        }
        // Send notifications
        const deliveryResult = await notificationService_1.notificationService.processPhotoLinkDelivery(photoLinkResult.data.id);
        if (!deliveryResult.success) {
            console.error('Notification delivery failed:', deliveryResult.error);
            // Don't fail the request, but log the error
        }
        return c.json({
            success: true,
            data: {
                photo_link: photoLinkResult.data,
                share_url: `${process.env.BASE_URL || 'http://localhost:3000'}/share/${photoLinkResult.data.uuid}`,
                delivery_attempted: deliveryResult.success,
                delivery_error: deliveryResult.error
            }
        });
    }
    catch (error) {
        console.error('Create photo link error:', error);
        return c.json({ success: false, error: 'Internal server error' }, 500);
    }
});
/**
 * Access photos via UUID link
 * GET /share/:uuid
 */
share.get('/:uuid', async (c) => {
    try {
        const uuid = c.req.param('uuid');
        if (!uuid) {
            return c.json({ success: false, error: 'UUID is required' }, 400);
        }
        // Get photo link and verify access
        const photoLinkResult = await photoLinksService_1.photoLinksService.getPhotoLinkByUuid(uuid);
        if (!photoLinkResult.success || !photoLinkResult.data) {
            return c.json({ success: false, error: 'Photo link not found or expired' }, 404);
        }
        const photoLink = photoLinkResult.data;
        // Check if link is expired
        if (photoLink.expires_at && new Date(photoLink.expires_at) < new Date()) {
            return c.json({ success: false, error: 'Photo link has expired' }, 410);
        }
        // Check if max access count reached
        if (photoLink.access_count >= photoLink.max_access_count) {
            return c.json({ success: false, error: 'Photo link access limit reached' }, 429);
        }
        // Get photos for this link
        const photosResult = await photoLinksService_1.photoLinksService.getPhotosForLink(photoLink.id);
        if (!photosResult.success || !photosResult.photos) {
            return c.json({ success: false, error: 'Failed to retrieve photos' }, 500);
        }
        // Track access
        await photoLinksService_1.photoLinksService.trackPhotoLinkAccess(uuid);
        // Return HTML page for photo viewing
        const html = generatePhotoViewerHTML(photoLink, photosResult.photos);
        return c.html(html);
    }
    catch (error) {
        console.error('Photo link access error:', error);
        return c.json({ success: false, error: 'Internal server error' }, 500);
    }
});
/**
 * Get photo link status and metadata
 * GET /share/:uuid/info
 */
share.get('/:uuid/info', async (c) => {
    try {
        const uuid = c.req.param('uuid');
        if (!uuid) {
            return c.json({ success: false, error: 'UUID is required' }, 400);
        }
        const photoLinkResult = await photoLinksService_1.photoLinksService.getPhotoLinkByUuid(uuid);
        if (!photoLinkResult.success || !photoLinkResult.data) {
            return c.json({ success: false, error: 'Photo link not found' }, 404);
        }
        const photoLink = photoLinkResult.data;
        // Get photos count
        const photosResult = await photoLinksService_1.photoLinksService.getPhotosForLink(photoLink.id);
        const photoCount = photosResult.success ? photosResult.photos?.length || 0 : 0;
        return c.json({
            success: true,
            data: {
                uuid: photoLink.uuid,
                recipient_email: photoLink.recipient_email,
                recipient_phone: photoLink.recipient_phone,
                created_at: photoLink.created_at,
                expires_at: photoLink.expires_at,
                access_count: photoLink.access_count,
                max_access_count: photoLink.max_access_count,
                photo_count: photoCount,
                status: photoLink.status,
                is_expired: photoLink.expires_at ? new Date(photoLink.expires_at) < new Date() : false,
                is_access_limit_reached: photoLink.access_count >= photoLink.max_access_count
            }
        });
    }
    catch (error) {
        console.error('Photo link info error:', error);
        return c.json({ success: false, error: 'Internal server error' }, 500);
    }
});
/**
 * Download individual photo
 * GET /share/:uuid/photo/:photoId
 */
share.get('/:uuid/photo/:photoId', async (c) => {
    try {
        const uuid = c.req.param('uuid');
        const photoId = c.req.param('photoId');
        if (!uuid || !photoId) {
            return c.json({ success: false, error: 'UUID and photo ID are required' }, 400);
        }
        // Verify photo link access
        const photoLinkResult = await photoLinksService_1.photoLinksService.getPhotoLinkByUuid(uuid);
        if (!photoLinkResult.success || !photoLinkResult.data) {
            return c.json({ success: false, error: 'Photo link not found or expired' }, 404);
        }
        const photoLink = photoLinkResult.data;
        // Check if link is expired or access limit reached
        if (photoLink.expires_at && new Date(photoLink.expires_at) < new Date()) {
            return c.json({ success: false, error: 'Photo link has expired' }, 410);
        }
        if (photoLink.access_count >= photoLink.max_access_count) {
            return c.json({ success: false, error: 'Photo link access limit reached' }, 429);
        }
        // Verify photo belongs to this link
        if (!photoLink.photo_ids.includes(photoId)) {
            return c.json({ success: false, error: 'Photo not found in this collection' }, 404);
        }
        // Get photo from storage
        const { data: photoData, error: storageError } = await supabase_1.supabase.storage
            .from('photo-booth-images')
            .download(`photos/${photoId}`);
        if (storageError) {
            console.error('Photo download error:', storageError);
            return c.json({ success: false, error: 'Failed to download photo' }, 500);
        }
        // Convert blob to array buffer
        const arrayBuffer = await photoData.arrayBuffer();
        // Set appropriate headers for image download
        c.header('Content-Type', photoData.type || 'image/jpeg');
        c.header('Content-Disposition', `attachment; filename="photo-${photoId}.jpg"`);
        return c.body(arrayBuffer);
    }
    catch (error) {
        console.error('Photo download error:', error);
        return c.json({ success: false, error: 'Internal server error' }, 500);
    }
});
/**
 * Webhooks for delivery status updates
 */
// SES webhook endpoint
share.post('/webhooks/ses', async (c) => {
    try {
        const webhookData = await c.req.json();
        await notificationService_1.notificationService.handleSESWebhook(webhookData);
        return c.json({ success: true });
    }
    catch (error) {
        console.error('SES webhook error:', error);
        return c.json({ success: false, error: 'Failed to process SES webhook' }, 500);
    }
});
// Twilio webhook endpoint
share.post('/webhooks/twilio', async (c) => {
    try {
        const webhookData = await c.req.parseBody();
        await notificationService_1.notificationService.handleTwilioWebhook(webhookData);
        return c.json({ success: true });
    }
    catch (error) {
        console.error('Twilio webhook error:', error);
        return c.json({ success: false, error: 'Failed to process Twilio webhook' }, 500);
    }
});
/**
 * Generate HTML for photo viewer page
 */
function generatePhotoViewerHTML(photoLink, photos) {
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your PhotoBooth Pictures</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                color: #333;
            }
            
            .container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 20px;
            }
            
            .header {
                text-align: center;
                margin-bottom: 40px;
                color: white;
            }
            
            .header h1 {
                font-size: 2.5rem;
                margin-bottom: 10px;
            }
            
            .header p {
                font-size: 1.1rem;
                opacity: 0.9;
            }
            
            .info-card {
                background: rgba(255, 255, 255, 0.95);
                border-radius: 15px;
                padding: 20px;
                margin-bottom: 30px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            }
            
            .photo-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 20px;
                margin-bottom: 30px;
            }
            
            .photo-card {
                background: white;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                transition: transform 0.3s ease;
            }
            
            .photo-card:hover {
                transform: translateY(-5px);
            }
            
            .photo-image {
                width: 100%;
                height: 250px;
                object-fit: cover;
                background: #f0f0f0;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #666;
                font-size: 1.2rem;
            }
            
            .photo-actions {
                padding: 15px;
            }
            
            .download-btn {
                width: 100%;
                padding: 12px;
                background: #e91e63;
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: background-color 0.3s ease;
            }
            
            .download-btn:hover {
                background: #c2185b;
            }
            
            .download-all-btn {
                display: block;
                width: 200px;
                margin: 0 auto 20px;
                padding: 15px;
                background: #4caf50;
                color: white;
                text-decoration: none;
                border-radius: 8px;
                font-size: 1.1rem;
                font-weight: 600;
                text-align: center;
                transition: background-color 0.3s ease;
            }
            
            .download-all-btn:hover {
                background: #45a049;
            }
            
            .warning {
                background: #fff3cd;
                border: 1px solid #ffeaa7;
                color: #856404;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 20px;
            }
            
            @media (max-width: 768px) {
                .container {
                    padding: 15px;
                }
                
                .header h1 {
                    font-size: 2rem;
                }
                
                .photo-grid {
                    grid-template-columns: 1fr;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>📸 Your PhotoBooth Pictures</h1>
                <p>Your photos are ready for download</p>
            </div>
            
            <div class="info-card">
                <div class="warning">
                    <strong>⏰ Important:</strong> This link expires on ${new Date(photoLink.expires_at).toLocaleDateString()} 
                    and can be accessed ${photoLink.max_access_count - photoLink.access_count} more time(s).
                </div>
                
                <p><strong>📊 Photos Available:</strong> ${photos.length}</p>
                <p><strong>🔢 Access Count:</strong> ${photoLink.access_count + 1} of ${photoLink.max_access_count}</p>
                <p><strong>📅 Created:</strong> ${new Date(photoLink.created_at).toLocaleDateString()}</p>
            </div>
            
            ${photos.length > 1 ? '<a href="#" class="download-all-btn" onclick="downloadAll()">📥 Download All Photos</a>' : ''}
            
            <div class="photo-grid">
                ${photos.map((photo, index) => `
                    <div class="photo-card">
                        <div class="photo-image">
                            Photo ${index + 1}
                            <br>
                            <small>${photo.file_name || 'Untitled'}</small>
                        </div>
                        <div class="photo-actions">
                            <button class="download-btn" onclick="downloadPhoto('${photo.id}')">
                                📥 Download Photo ${index + 1}
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <script>
            function downloadPhoto(photoId) {
                const url = '${baseUrl}/share/${photoLink.uuid}/photo/' + photoId;
                const link = document.createElement('a');
                link.href = url;
                link.download = 'photo-' + photoId + '.jpg';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
            
            function downloadAll() {
                const photoIds = ${JSON.stringify(photos.map(p => p.id))};
                photoIds.forEach((photoId, index) => {
                    setTimeout(() => downloadPhoto(photoId), index * 1000);
                });
            }
        </script>
    </body>
    </html>
  `;
}
