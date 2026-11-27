// Autorise uniquement les rôles listés, ex : authorizeRoles('restaurateur', 'admin')
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentification requise' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Vous n'avez pas la permission d'accéder à cette ressource" });
    }

    next();
  };
};

module.exports = { authorizeRoles };
