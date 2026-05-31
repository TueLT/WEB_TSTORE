const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve()
    .then(() => handler(req, res, next))
    .catch(next);

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = Number(error.statusCode || error.status || 500);
  const payload = {
    message: error.message || 'Có lỗi xảy ra. Vui lòng thử lại.',
  };

  if (error.required) {
    payload.required = error.required;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  asyncHandler,
  errorHandler,
};
