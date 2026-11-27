const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Vérifie le jeton JWT et charge l'utilisateur depuis la base.
// Le rôle vient de la base, pas du jeton : une désactivation est donc immédiate (règle 10).
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentification requise' });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({ message: 'Jeton invalide ou expiré' });
    }

    const user = await User.findById(decoded.id).select('role isActive');

    if (!user) {
      return res.status(401).json({ message: "L'utilisateur n'existe plus" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Votre compte est désactivé' });
    }

    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (error) {
    console.error('Erreur authentification :', error);
    return res.status(500).json({ message: "Erreur serveur pendant l'authentification" });
  }
};

// Comme protect, mais laisse passer les visiteurs non connectés (req.user reste vide).
// Utilisé par GET /api/restaurants/:id (Étudiant 2).
const optionalAuth = async (req, res, next) => {
  if (!req.headers.authorization) return next();
  return protect(req, res, next);
};

module.exports = { protect, optionalAuth };
