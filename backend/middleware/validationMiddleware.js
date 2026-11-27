const { body, validationResult } = require('express-validator');

// Renvoie 400 avec le premier message d'erreur (et la liste complète)
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg }))
    });
  }

  next();
};

// Règles réutilisables
const nameRule = (field, label) =>
  body(field)
    .isString().withMessage(`${label} est obligatoire`)
    .trim()
    .notEmpty().withMessage(`${label} est obligatoire`)
    .isLength({ max: 50 }).withMessage(`${label} ne doit pas dépasser 50 caractères`);

const phoneRule = () =>
  body('telephone')
    .isString().withMessage('Le téléphone est obligatoire')
    .trim()
    .notEmpty().withMessage('Le téléphone est obligatoire')
    .matches(/^\+?[0-9]{8,15}$/)
    .withMessage('Le téléphone doit contenir entre 8 et 15 chiffres');

const passwordRule = (field = 'password') =>
  body(field)
    .isString().withMessage('Le mot de passe est obligatoire')
    .isLength({ min: 8, max: 64 })
    .withMessage('Le mot de passe doit contenir entre 8 et 64 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir une minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir une majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir un chiffre');

// ---------- Jeux de règles ----------
const validateRegister = [
  nameRule('nom', 'Le nom'),
  nameRule('prenom', 'Le prénom'),
  body('email')
    .isString().withMessage("L'email est obligatoire")
    .trim()
    .isEmail().withMessage("L'email n'est pas valide")
    .normalizeEmail({ gmail_remove_dots: false }),
  phoneRule(),
  passwordRule('password'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('La confirmation ne correspond pas au mot de passe'),
  handleValidation
];

const validateLogin = [
  body('email').isString().trim().isEmail().withMessage("L'email n'est pas valide"),
  body('password').isString().notEmpty().withMessage('Le mot de passe est obligatoire'),
  handleValidation
];

const validateProfileUpdate = [
  body('nom').optional().isString().trim().notEmpty().withMessage('Le nom ne peut pas être vide'),
  body('prenom').optional().isString().trim().notEmpty().withMessage('Le prénom ne peut pas être vide'),
  body('telephone').optional().isString().trim()
    .matches(/^\+?[0-9]{8,15}$/)
    .withMessage('Le téléphone doit contenir entre 8 et 15 chiffres'),
  handleValidation
];

const validatePasswordChange = [
  body('currentPassword').isString().notEmpty().withMessage('Le mot de passe actuel est obligatoire'),
  passwordRule('newPassword'),
  handleValidation
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validatePasswordChange
};
