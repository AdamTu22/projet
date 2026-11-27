// OWNER: Student 3 — image upload for dishes (multer).
// Usage: router.post('/', uploadDishImage, handler)  -> file in req.file, field name "image".
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'dishes');
const PUBLIC_PREFIX = '/uploads/dishes/';
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[file.mimetype];
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${ext}`);
  },
});

const multerInstance = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Format d\'image non supporté (jpeg, png ou webp uniquement)');
    err.status = 400;
    cb(err);
  },
}).single('image');

// Wrap multer so its errors become clean 400 responses instead of 500s.
function uploadDishImage(req, res, next) {
  multerInstance(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image trop volumineuse (2 Mo maximum)' : err.message;
      return res.status(400).json({ message });
    }
    return res.status(err.status || 400).json({ message: err.message });
  });
}

// Turns a stored file into the public URL saved in Dish.image.
function publicPath(file) {
  return file ? PUBLIC_PREFIX + file.filename : undefined;
}

// Deletes a previously uploaded image (only files we own under /uploads/dishes/).
function removeImage(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith(PUBLIC_PREFIX)) return;
  const filePath = path.join(UPLOAD_DIR, path.basename(imageUrl));
  fs.unlink(filePath, () => {}); // ignore "file not found"
}

module.exports = { uploadDishImage, publicPath, removeImage, UPLOAD_DIR };
