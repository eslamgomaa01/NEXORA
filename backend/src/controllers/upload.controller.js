const { processAndSaveFile } = require('../security/fileUploader');
const ApiResponse = require('../utils/apiResponse');
const { ValidationError } = require('../utils/apiError');

class UploadController {
  static async uploadSingle(req, res, next) {
    try {
      if (!req.file) {
        throw new ValidationError('No image file uploaded.');
      }

      const result = await processAndSaveFile(req.file);
      return ApiResponse.created(res, result, 'Image uploaded successfully.');
    } catch (err) {
      next(err);
    }
  }

  static async uploadMultiple(req, res, next) {
    try {
      if (!req.files || req.files.length === 0) {
        throw new ValidationError('No image files uploaded.');
      }

      const results = [];
      for (const file of req.files) {
        const saved = await processAndSaveFile(file);
        results.push(saved);
      }

      return ApiResponse.created(
        res,
        { images: results },
        `${results.length} images uploaded successfully.`
      );
    } catch (err) {
      next(err);
    }
  }
}

module.exports = UploadController;
