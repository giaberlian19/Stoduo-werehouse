const errorMiddleware = (err, req, res, next) => {
  // Menampilkan detail error di terminal
  console.error("Application Error:", err);

  // Mengambil status code dari error
  const statusCode = err.statusCode || 500;

  // Mengirim respons error ke client
  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Terjadi kesalahan pada server" : err.message,
  });
};

module.exports = errorMiddleware;
