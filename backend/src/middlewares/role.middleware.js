const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: "ERROR",
        message: "Utilisateur non authentifié."
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: "ERROR",
        message: "Accès interdit. Rôle insuffisant."
      });
    }

    next();
  };
};

module.exports = {
  authorizeRoles
};