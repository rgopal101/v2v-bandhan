export const ok = (res, data, message = 'Success', extra = {}) =>
 res.json({ success: true, status: true, message, data, ...extra });
export const fail = (res, status, message) =>
 res.status(status).json({ success: false, status: false, message, data: null });
export const asyncHandler = fn => (req,res,next) =>
  Promise.resolve(fn(req,res,next)).catch(next);
