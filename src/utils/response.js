exports.success = (res, message, object = null, status = 200) => {
  res.status(status).json({
    success: true,
    message,
    object,
    errors: null
  });
};

exports.error = (res, message, errors = [], status = 400) => {
  res.status(status).json({
    success: false,
    message,
    object: null,
    errors
  });
};
