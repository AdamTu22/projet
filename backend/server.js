require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/database');

const app = express();

// Middleware
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:4200').split(',') }));
app.use(express.json());

// Images des plats (Étudiant 3)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'foodexpress-api' });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));             // Étudiant 1
app.use('/api/users', require('./routes/userRoutes'));            // Étudiant 1
app.use('/api/restaurants', require('./routes/restaurantRoutes')); // Étudiant 2
app.use('/api/categories', require('./routes/categoryRoutes'));   // Étudiant 2
app.use('/api/dishes', require('./routes/dishRoutes'));           // Étudiant 3
app.use('/api/orders', require('./routes/orderRoutes'));          // Étudiant 4
app.use('/api/dashboard', require('./routes/dashboardRoutes'));    // Étudiant 5

// Route inconnue
app.use((req, res) => {
  res.status(404).json({ message: 'Route introuvable' });
});

// Erreurs non gérées
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Erreur serveur' });
});

module.exports = app;

// Démarrage du serveur (pas pendant les tests)
if (require.main === module) {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    console.error('JWT_SECRET ou MONGO_URI manquant. Vérifiez votre fichier .env');
    process.exit(1);
  }

  const PORT = process.env.PORT || 3000;

  connectDB().then(() => {
    app.listen(PORT, () => console.log(`FoodExpress API lancée sur le port ${PORT}`));
  });
}
