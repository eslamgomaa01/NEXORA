/**
 * Base Controller
 * Wraps async action methods to automatically catch unhandled rejections
 */
class BaseController {
  static catchAsync(fn) {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }
}

module.exports = BaseController;
