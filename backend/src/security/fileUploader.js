const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { ValidationError } = require('../utils/apiError');

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const FORBIDDEN_EXTENSIONS = new Set([
  '.exe', '.sh', '.php', '.phtml', '.php5', '.js', '.py', '.bat', '.cmd', '.pl', '.cgi', '.dll', '.jar', '.vbs'
]);

const UPLOAD_DIR = path.resolve(__dirname, '../../public/uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Validate image buffer header bytes (Magic Numbers)
 * @param {Buffer} buffer 
 * @returns {string|null} Detected mime type or null if invalid
 */
function inspectMagicNumbers(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF ... WEBP (0x52 0x49 0x46 0x46 ... 0x57 0x45 0x42 0x50)
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'image/webp';
  }

  // AVIF: contains 'ftypavif' in first 32 bytes
  const headerStr = buffer.slice(0, 32).toString('ascii');
  if (headerStr.includes('ftypavif') || headerStr.includes('ftypavis')) {
    return 'image/avif';
  }

  return null;
}

/**
 * Memory storage multer instance
 */
const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (FORBIDDEN_EXTENSIONS.has(ext)) {
      return cb(new ValidationError('Forbidden executable file format detected.'), false);
    }
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new ValidationError(`Unsupported file format (${ext}). Allowed: JPG, PNG, WebP, AVIF`), false);
    }
    cb(null, true);
  }
});

/**
 * Process uploaded memory file, validate magic numbers, write safely to disk
 * @param {Express.Multer.File} file 
 * @returns {Promise<{ filename: string, url: string, size: number, mimeType: string }>}
 */
async function processAndSaveFile(file) {
  if (!file || !file.buffer) {
    throw new ValidationError('No file buffer received.');
  }

  // 1. Validate magic numbers / MIME type
  const detectedMime = inspectMagicNumbers(file.buffer);
  if (!detectedMime) {
    throw new ValidationError('Invalid image payload. File content does not match genuine image headers.');
  }

  // 2. Validate extension against detected mime
  const ext = path.extname(file.originalname).toLowerCase();
  const extMimeMap = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif'
  };

  if (extMimeMap[ext] !== detectedMime) {
    throw new ValidationError(`Mismatched file extension (${ext}) for detected image type (${detectedMime}).`);
  }

  // 3. Generate secure, collision-free filename
  const safeFilename = `img_${crypto.randomUUID()}_${Date.now()}${ext}`;
  const targetPath = path.join(UPLOAD_DIR, safeFilename);

  // 4. Ensure path doesn't escape upload directory (Path Traversal defense)
  if (!targetPath.startsWith(UPLOAD_DIR)) {
    throw new ValidationError('Invalid target path detected.');
  }

  // 5. Write to disk
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    filename: safeFilename,
    url: `/uploads/${safeFilename}`,
    size: file.size,
    mimeType: detectedMime
  };
}

module.exports = {
  uploadMiddleware,
  inspectMagicNumbers,
  processAndSaveFile,
  UPLOAD_DIR,
  MAX_FILE_SIZE
};
