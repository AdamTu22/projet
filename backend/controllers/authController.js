const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Génère le jeton JWT : payload { id, role }
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// Données de l'utilisateur renvoyées au front (jamais le mot de passe)
const userResponse = (user) => ({
  _id: user._id,
  nom: user.nom,
  prenom: user.prenom,
  email: user.email,
  telephone: user.telephone,
  role: user.role
});

// POST /api/auth/register : inscription d'un client
const register = async (req, res) => {
  try {
    const { nom, prenom, email, password, telephone } = req.body;

    // Email unique (règle 1)
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Cet email est déjà utilisé' });
    }

    // Hachage du mot de passe (règle 11)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Le compte créé a toujours le rôle client
    const user = await User.create({
      nom,
      prenom,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      telephone,
      role: 'client'
    });

    return res.status(201).json({
      success: true,
      message: 'Compte créé avec succès',
      token: generateToken(user),
      user: userResponse(user)
    });
  } catch (error) {
    console.error('Erreur inscription :', error);

    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Cet email est déjà utilisé' });
    }

    return res.status(500).json({ success: false, message: "Erreur serveur pendant l'inscription" });
  }
};

// POST /api/auth/login : connexion
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Le mot de passe est exclu par défaut dans le modèle
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    // Compte désactivé (règle 10)
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Votre compte est désactivé' });
    }

    return res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      token: generateToken(user),
      user: userResponse(user)
    });
  } catch (error) {
    console.error('Erreur connexion :', error);
    return res.status(500).json({ success: false, message: 'Erreur serveur pendant la connexion' });
  }
};

// GET /api/auth/me : profil de l'utilisateur connecté
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Erreur profil :', error);
    return res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

module.exports = { register, login, getMe };
