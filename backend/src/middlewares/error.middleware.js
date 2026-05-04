const notFoundHandler = (req, res) => {
  return res.status(404).json({
    status: "ERROR",
    message: `Route introuvable : ${req.method} ${req.originalUrl}`
  });
};

const globalErrorHandler = (error, req, res, next) => {
  console.error("Erreur serveur :", error);

  return res.status(error.statusCode || 500).json({
    status: "ERROR",
    message: error.message || "Erreur interne du serveur."
  });
};

module.exports = {
  notFoundHandler,
  globalErrorHandler
};