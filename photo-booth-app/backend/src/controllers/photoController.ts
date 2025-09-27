import { Context } from 'hono'
import { storageService } from '../services/storage'
import { v4 as uuidv4 } from 'uuid'

export const uploadPhotoController = async (c: Context) => {
    try {
        const formData = await c.req.formData()
        const file = formData.get('photo') as File
        const sessionId = formData.get('sessionId') as string
        const layoutId = formData.get('layoutId') as string

        if (!file) {
            return c.json({ success: false, error: 'No file provided' }, 400)
        }

        // Create temporary file path
        const buffer = await file.arrayBuffer()
        const tempPath = `/tmp/${uuidv4()}_${file.name}`
        
        // Save buffer to temporary file (in a real app, you might use a different approach)
        const fs = await import('fs')
        fs.writeFileSync(tempPath, Buffer.from(buffer))

        const result = await storageService.uploadPhoto(tempPath, {
            originalName: file.name,
            sessionId: sessionId || undefined,
            layoutId: layoutId || undefined
        })

        // Cleanup temp file
        fs.unlinkSync(tempPath)

        if (result.success) {
            return c.json({ 
                success: true, 
                message: 'Photo uploaded successfully', 
                data: result.data 
            }, 201)
        } else {
            return c.json({ 
                success: false, 
                error: result.error 
            }, 500)
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return c.json({ 
            success: false, 
            message: 'Error uploading photo', 
            error: errorMessage 
        }, 500)
    }
}

export const getPhotosController = async (c: Context) => {
    try {
        const sessionId = c.req.query('sessionId')
        const limit = parseInt(c.req.query('limit') || '20')
        const offset = parseInt(c.req.query('offset') || '0')

        let photos
        if (sessionId) {
            photos = await storageService.getPhotosBySession(sessionId)
        } else {
            // For now, get recent photos - in a full implementation, you'd add pagination
            const stats = await storageService.getStorageStats()
            photos = stats.recentPhotos.slice(offset, offset + limit)
        }

        return c.json({
            success: true,
            data: photos,
            count: photos.length
        })
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return c.json({ 
            success: false, 
            message: 'Error retrieving photos', 
            error: errorMessage 
        }, 500)
    }
}

export const getPhotoController = async (c: Context) => {
    try {
        const photoId = c.req.param('id')
        
        if (!photoId) {
            return c.json({ success: false, error: 'Photo ID required' }, 400)
        }

        const photo = await storageService.getPhoto(photoId)
        
        if (!photo) {
            return c.json({ success: false, error: 'Photo not found' }, 404)
        }

        return c.json({
            success: true,
            data: photo
        })
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return c.json({ 
            success: false, 
            error: errorMessage 
        }, 500)
    }
}

export const deletePhotoController = async (c: Context) => {
    try {
        const photoId = c.req.param('id')
        
        if (!photoId) {
            return c.json({ success: false, error: 'Photo ID required' }, 400)
        }

        const success = await storageService.deletePhoto(photoId)
        
        if (success) {
            return c.json({
                success: true,
                message: 'Photo deleted successfully'
            })
        } else {
            return c.json({ success: false, error: 'Photo not found or delete failed' }, 404)
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return c.json({ 
            success: false, 
            error: errorMessage 
        }, 500)
    }
}

export const getStorageStatsController = async (c: Context) => {
    try {
        const stats = await storageService.getStorageStats()
        
        return c.json({
            success: true,
            data: stats
        })
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return c.json({ 
            success: false, 
            error: errorMessage 
        }, 500)
    }
}