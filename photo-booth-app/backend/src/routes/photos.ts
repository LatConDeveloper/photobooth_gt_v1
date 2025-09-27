import { Hono } from 'hono'
import { 
  uploadPhotoController,
  getPhotosController,
  getPhotoController,
  deletePhotoController,
  getStorageStatsController
} from '../controllers/photoController'

const photos = new Hono()

// GET /photos - Get all photos (with optional filtering)
photos.get('/', getPhotosController)

// GET /photos/stats - Get storage statistics  
photos.get('/stats', getStorageStatsController)

// GET /photos/:id - Get specific photo
photos.get('/:id', getPhotoController)

// POST /photos - Upload new photo
photos.post('/', uploadPhotoController)

// DELETE /photos/:id - Delete photo
photos.delete('/:id', deletePhotoController)

export default photos