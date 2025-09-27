import { supabase, PhotoRecord } from '../lib/supabase'
import config from '../config'
import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'

interface UploadResult {
  success: boolean
  data?: {
    id: string
    filename: string
    publicUrl: string
    filePath: string
  }
  error?: string
}

interface PhotoMetadata {
  originalName: string
  sessionId?: string
  layoutId?: string
  filters?: string[]
}

export class SupabaseStorageService {
  private bucket = config.storage.photos

  async uploadPhoto(
    filePath: string, 
    metadata: PhotoMetadata
  ): Promise<UploadResult> {
    try {
      // Read file
      const fileBuffer = fs.readFileSync(filePath)
      const fileExtension = path.extname(metadata.originalName)
      const filename = `${uuidv4()}${fileExtension}`
      const storagePath = `photos/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${filename}`

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(this.bucket)
        .upload(storagePath, fileBuffer, {
          contentType: this.getMimeType(fileExtension),
          duplex: 'half'
        })

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`)
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from(this.bucket)
        .getPublicUrl(storagePath)

      // Save record to database
      const photoRecord: Omit<PhotoRecord, 'created_at'> = {
        id: uuidv4(),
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
      }

      const { data: dbData, error: dbError } = await supabase
        .from('photos')
        .insert([photoRecord])
        .select()

      if (dbError) {
        // If database insert fails, try to cleanup uploaded file
        await this.deleteFile(storagePath)
        throw new Error(`Database insert failed: ${dbError.message}`)
      }

      return {
        success: true,
        data: {
          id: photoRecord.id,
          filename,
          publicUrl: publicUrlData.publicUrl,
          filePath: storagePath
        }
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown upload error'
      }
    }
  }

  async getPhoto(photoId: string): Promise<PhotoRecord | null> {
    try {
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .eq('id', photoId)
        .single()

      if (error) {
        throw new Error(`Failed to get photo: ${error.message}`)
      }

      return data
    } catch (error) {
      console.error('Get photo error:', error)
      return null
    }
  }

  async getPhotosBySession(sessionId: string): Promise<PhotoRecord[]> {
    try {
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false })

      if (error) {
        throw new Error(`Failed to get photos: ${error.message}`)
      }

      return data || []
    } catch (error) {
      console.error('Get session photos error:', error)
      return []
    }
  }

  async getPhotoUrl(photoId: string): Promise<string | null> {
    try {
      const photo = await this.getPhoto(photoId)
      if (!photo) return null

      const { data } = supabase.storage
        .from(this.bucket)
        .getPublicUrl(photo.file_path)

      return data.publicUrl
    } catch (error) {
      console.error('Get photo URL error:', error)
      return null
    }
  }

  async deletePhoto(photoId: string): Promise<boolean> {
    try {
      const photo = await this.getPhoto(photoId)
      if (!photo) return false

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from(this.bucket)
        .remove([photo.file_path])

      if (storageError) {
        console.error('Storage delete error:', storageError)
      }

      // Delete from database
      const { error: dbError } = await supabase
        .from('photos')
        .delete()
        .eq('id', photoId)

      if (dbError) {
        throw new Error(`Database delete failed: ${dbError.message}`)
      }

      return true
    } catch (error) {
      console.error('Delete photo error:', error)
      return false
    }
  }

  private async deleteFile(filePath: string): Promise<void> {
    try {
      await supabase.storage
        .from(this.bucket)
        .remove([filePath])
    } catch (error) {
      console.error('File cleanup failed:', error)
    }
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg', 
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif'
    }
    return mimeTypes[extension.toLowerCase()] || 'application/octet-stream'
  }

  // Utility method to get storage stats
  async getStorageStats(): Promise<{
    totalPhotos: number,
    totalSize: number,
    recentPhotos: PhotoRecord[]
  }> {
    try {
      const { data: photos, error } = await supabase
        .from('photos')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error

      const { count } = await supabase
        .from('photos')
        .select('*', { count: 'exact', head: true })

      const totalSize = photos?.reduce((sum, photo) => sum + (photo.file_size || 0), 0) || 0

      return {
        totalPhotos: count || 0,
        totalSize,
        recentPhotos: photos || []
      }
    } catch (error) {
      console.error('Get storage stats error:', error)
      return {
        totalPhotos: 0,
        totalSize: 0,
        recentPhotos: []
      }
    }
  }
}

// Export singleton instance
export const storageService = new SupabaseStorageService()

// Legacy exports for backward compatibility
export const uploadPhoto = storageService.uploadPhoto.bind(storageService)
export const getPhotoUrl = storageService.getPhotoUrl.bind(storageService)
export const deletePhoto = storageService.deletePhoto.bind(storageService)