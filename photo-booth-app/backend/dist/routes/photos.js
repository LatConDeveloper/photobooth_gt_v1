"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const photoController_1 = require("../controllers/photoController");
const photos = new hono_1.Hono();
// GET /photos - Get all photos (with optional filtering)
photos.get('/', photoController_1.getPhotosController);
// GET /photos/stats - Get storage statistics  
photos.get('/stats', photoController_1.getStorageStatsController);
// GET /photos/:id - Get specific photo
photos.get('/:id', photoController_1.getPhotoController);
// POST /photos - Upload new photo
photos.post('/', photoController_1.uploadPhotoController);
// DELETE /photos/:id - Delete photo
photos.delete('/:id', photoController_1.deletePhotoController);
exports.default = photos;
