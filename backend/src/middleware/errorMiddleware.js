export const errorHandler = (err, req, res, next) => {
  console.error(err.stack); // Log error in console

  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error'
  });
};
