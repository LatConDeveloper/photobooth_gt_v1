"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = void 0;
const client_ses_1 = require("@aws-sdk/client-ses");
const twilio_1 = require("twilio");
const photoLinksService_1 = require("./photoLinksService");
// AWS SES Configuration
const sesClient = new client_ses_1.SESClient({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
    }
});
// Twilio Configuration
const twilioClient = new twilio_1.Twilio(process.env.TWILIO_ACCOUNT_SID || '', process.env.TWILIO_AUTH_TOKEN || '');
class NotificationService {
    constructor() {
        this.baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        this.fromEmail = process.env.FROM_EMAIL || 'photos@photobooth.com';
        this.twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER || '';
    }
    /**
     * Send photo link via email using AWS SES
     */
    async sendEmailNotification(photoLinkId, recipientEmail, photoLink, customTemplate) {
        let logEntry = null;
        try {
            // Log the notification attempt
            logEntry = await photoLinksService_1.notificationLogsService.logNotification({
                photo_link_id: photoLinkId,
                delivery_method: 'email',
                recipient: recipientEmail,
                status: 'pending'
            });
            if (!logEntry) {
                return { success: false, error: 'Failed to log notification' };
            }
            const template = customTemplate || this.getDefaultEmailTemplate(photoLink);
            const emailParams = {
                Source: this.fromEmail,
                Destination: {
                    ToAddresses: [recipientEmail]
                },
                Message: {
                    Subject: {
                        Data: template.subject,
                        Charset: 'UTF-8'
                    },
                    Body: {
                        Html: {
                            Data: template.htmlBody,
                            Charset: 'UTF-8'
                        },
                        Text: {
                            Data: template.textBody,
                            Charset: 'UTF-8'
                        }
                    }
                },
                ConfigurationSetName: process.env.SES_CONFIGURATION_SET // Optional: for tracking
            };
            const command = new client_ses_1.SendEmailCommand(emailParams);
            const result = await sesClient.send(command);
            if (result.MessageId) {
                // Update log with success
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logEntry.id, 'sent', result.MessageId, { sesResponse: result });
                return { success: true, messageId: result.MessageId };
            }
            else {
                // Update log with failure
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logEntry.id, 'failed', undefined, undefined, 'No message ID returned from SES');
                return { success: false, error: 'Failed to send email' };
            }
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown email error';
            console.error('Email sending error:', error);
            // Update log with error
            if (logEntry?.id) {
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logEntry.id, 'failed', undefined, { error: errorMessage }, errorMessage);
            }
            return { success: false, error: errorMessage };
        }
    }
    /**
     * Send photo link via SMS using Twilio
     */
    async sendSMSNotification(photoLinkId, recipientPhone, photoLink, customTemplate) {
        let logEntry = null;
        try {
            // Log the notification attempt
            logEntry = await photoLinksService_1.notificationLogsService.logNotification({
                photo_link_id: photoLinkId,
                delivery_method: 'sms',
                recipient: recipientPhone,
                status: 'pending'
            });
            if (!logEntry) {
                return { success: false, error: 'Failed to log notification' };
            }
            const template = customTemplate || this.getDefaultSMSTemplate(photoLink);
            const message = await twilioClient.messages.create({
                body: template.message,
                from: this.twilioPhoneNumber,
                to: recipientPhone
            });
            if (message.sid) {
                // Update log with success
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logEntry.id, 'sent', message.sid, {
                    twilioResponse: {
                        sid: message.sid,
                        status: message.status,
                        price: message.price,
                        priceUnit: message.priceUnit
                    }
                });
                return { success: true, messageSid: message.sid };
            }
            else {
                // Update log with failure
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logEntry.id, 'failed', undefined, undefined, 'No message SID returned from Twilio');
                return { success: false, error: 'Failed to send SMS' };
            }
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown SMS error';
            console.error('SMS sending error:', error);
            // Update log with error
            if (logEntry?.id) {
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logEntry.id, 'failed', undefined, { error: errorMessage }, errorMessage);
            }
            return { success: false, error: errorMessage };
        }
    }
    /**
     * Send photo link via both email and SMS
     */
    async sendDualNotification(photoLinkId, recipientEmail, recipientPhone, photoLink, emailTemplate, smsTemplate) {
        const [emailResult, smsResult] = await Promise.all([
            this.sendEmailNotification(photoLinkId, recipientEmail, photoLink, emailTemplate),
            this.sendSMSNotification(photoLinkId, recipientPhone, photoLink, smsTemplate)
        ]);
        return { emailResult, smsResult };
    }
    /**
     * Process photo link delivery based on delivery method
     */
    async processPhotoLinkDelivery(photoLinkId) {
        try {
            // Get photo link details
            const { data: photoLink, error } = await supabase_1.supabase
                .from('photo_links')
                .select('*')
                .eq('id', photoLinkId)
                .single();
            if (error || !photoLink) {
                return { success: false, error: 'Photo link not found' };
            }
            const shareUrl = `${this.baseUrl}/share/${photoLink.uuid}`;
            let emailResult, smsResult;
            switch (photoLink.delivery_method) {
                case 'email':
                    if (!photoLink.recipient_email) {
                        return { success: false, error: 'No email address provided' };
                    }
                    emailResult = await this.sendEmailNotification(photoLinkId, photoLink.recipient_email, shareUrl);
                    if (!emailResult.success) {
                        return { success: false, error: emailResult.error };
                    }
                    break;
                case 'sms':
                    if (!photoLink.recipient_phone) {
                        return { success: false, error: 'No phone number provided' };
                    }
                    smsResult = await this.sendSMSNotification(photoLinkId, photoLink.recipient_phone, shareUrl);
                    if (!smsResult.success) {
                        return { success: false, error: smsResult.error };
                    }
                    break;
                case 'both':
                    if (!photoLink.recipient_email || !photoLink.recipient_phone) {
                        return { success: false, error: 'Both email and phone number required' };
                    }
                    const dualResult = await this.sendDualNotification(photoLinkId, photoLink.recipient_email, photoLink.recipient_phone, shareUrl);
                    if (!dualResult.emailResult.success && !dualResult.smsResult.success) {
                        return {
                            success: false,
                            error: `Email: ${dualResult.emailResult.error}, SMS: ${dualResult.smsResult.error}`
                        };
                    }
                    break;
                default:
                    return { success: false, error: 'Invalid delivery method' };
            }
            // Update photo link status
            await photoLinksService_1.photoLinksService.updatePhotoLink(photoLinkId, {
                status: 'sent',
                sent_at: new Date().toISOString()
            });
            return { success: true };
        }
        catch (error) {
            console.error('Photo link delivery error:', error);
            return { success: false, error: 'Failed to process delivery' };
        }
    }
    /**
     * Get default email template
     */
    getDefaultEmailTemplate(photoLink) {
        return {
            subject: '📸 Your PhotoBooth Pictures Are Ready!',
            htmlBody: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e91e63;">Your Photos Are Ready! 📸</h2>
          <p>Thank you for using our PhotoBooth! Your photos are now available for download.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${photoLink}" 
               style="background-color: #e91e63; color: white; padding: 15px 30px; 
                      text-decoration: none; border-radius: 5px; font-weight: bold;
                      display: inline-block;">
              📥 Download Your Photos
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            This link will expire in 24 hours and can be accessed up to 10 times.
          </p>
          <p style="color: #666; font-size: 12px;">
            If you have any issues accessing your photos, please contact our support team.
          </p>
        </div>
      `,
            textBody: `
Your PhotoBooth Pictures Are Ready!

Thank you for using our PhotoBooth! Your photos are now available for download.

Download your photos: ${photoLink}

This link will expire in 24 hours and can be accessed up to 10 times.

If you have any issues accessing your photos, please contact our support team.
      `
        };
    }
    /**
     * Get default SMS template
     */
    getDefaultSMSTemplate(photoLink) {
        return {
            message: `📸 Your PhotoBooth pics are ready! Download them here: ${photoLink} (Link expires in 24hrs)`
        };
    }
    /**
     * Handle SES webhooks for delivery status
     */
    async handleSESWebhook(webhookData) {
        try {
            // Parse SES webhook data
            const { Message } = webhookData;
            const message = JSON.parse(Message);
            if (message.eventType === 'delivery') {
                // Find notification log by SES message ID
                const { data: logs } = await supabase_1.supabase
                    .from('notification_logs')
                    .select('*')
                    .eq('provider_id', message.mail.messageId)
                    .eq('delivery_method', 'email');
                if (logs && logs.length > 0) {
                    await photoLinksService_1.notificationLogsService.updateNotificationStatus(logs[0].id, 'delivered', message.mail.messageId, { sesWebhook: message });
                }
            }
            else if (message.eventType === 'bounce' || message.eventType === 'complaint') {
                // Handle bounces and complaints
                const { data: logs } = await supabase_1.supabase
                    .from('notification_logs')
                    .select('*')
                    .eq('provider_id', message.mail.messageId)
                    .eq('delivery_method', 'email');
                if (logs && logs.length > 0) {
                    await photoLinksService_1.notificationLogsService.updateNotificationStatus(logs[0].id, 'bounced', message.mail.messageId, { sesWebhook: message }, `${message.eventType}: ${message.bounce?.bounceSubType || message.complaint?.complaintFeedbackType}`);
                }
            }
        }
        catch (error) {
            console.error('SES webhook handling error:', error);
        }
    }
    /**
     * Handle Twilio webhooks for delivery status
     */
    async handleTwilioWebhook(webhookData) {
        try {
            const { MessageSid, MessageStatus } = webhookData;
            // Find notification log by Twilio SID
            const { data: logs } = await supabase_1.supabase
                .from('notification_logs')
                .select('*')
                .eq('provider_id', MessageSid)
                .eq('delivery_method', 'sms');
            if (logs && logs.length > 0) {
                let status = 'delivered';
                if (['failed', 'undelivered'].includes(MessageStatus)) {
                    status = 'failed';
                }
                await photoLinksService_1.notificationLogsService.updateNotificationStatus(logs[0].id, status, MessageSid, { twilioWebhook: webhookData });
            }
        }
        catch (error) {
            console.error('Twilio webhook handling error:', error);
        }
    }
}
// Export service instance
exports.notificationService = new NotificationService();
// Import supabase here to avoid circular dependency
const supabase_1 = require("../lib/supabase");
