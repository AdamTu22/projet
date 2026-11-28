// Tests d'intégration : espace administrateur (utilisateurs, restaurants, catégories) et profil.
// Lancer : npm test  (MongoDB local). Base "foodexpress_test_admin", supprimée à la fin.
process.env.MONGO_URI = process.env.TEST_MONGO_URI_ADMIN || 'mongodb://127.0.0.1:27017/foodexpress_test_admin';
process.env.JWT_SECRET = 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const app = require('../server');
const User = require('../models/User');
const Category = require('../models/Category');
const Dish = require('../models/Dish');

let adminToken, restoToken, clientToken, resto, client;

const login = async (email, password = 'Password123') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.status === 200 ? `Bearer ${res.body.token}` : res;
};

describe('admin + profil', () => {
  before(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    const hash = await bcrypt.hash('Password123', 4);
    [, resto, client] = await User.create([
      { nom: 'Admin', prenom: 'A', email: 'admin@test.tn', password: hash, role: 'admin' },
      { nom: 'Resto', prenom: 'R', email: 'resto@test.tn', password: hash, role: 'restaurateur' },
      { nom: 'Client', prenom: 'C', email: 'client@test.tn', password: hash, role: 'client', telephone: '22123456' },
    ]);
    adminToken = await login('admin@test.tn');
    restoToken = await login('resto@test.tn');
    clientToken = await login('client@test.tn');
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  test('inscription : mot de passe trop faible refusé (message en français)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      nom: 'X', prenom: 'Y', email: 'x@test.tn', telephone: '22123456', password: 'abc', confirmPassword: 'abc',
    }).expect(400);
    assert.match(res.body.message, /mot de passe/i);
  });

  test("l'admin recherche les utilisateurs", async () => {
    const res = await request(app).get('/api/users?search=client').set('Authorization', adminToken).expect(200);
    assert.equal(res.body.total, 1);
    assert.equal(res.body.users[0].email, 'client@test.tn');
  });

  test('un client ne peut pas lister les utilisateurs', async () => {
    await request(app).get('/api/users').set('Authorization', clientToken).expect(403);
  });

  test('profil : modification puis changement de mot de passe', async () => {
    const res = await request(app).put('/api/users/me').set('Authorization', clientToken)
      .send({ nom: 'Nouveau', prenom: 'Nom', telephone: '98765432' }).expect(200);
    assert.equal(res.body.user.nom, 'Nouveau');
    const bad = await request(app).put('/api/users/me/password').set('Authorization', clientToken)
      .send({ currentPassword: 'Mauvais1', newPassword: 'Nouveau123' }).expect(401);
    assert.equal(bad.body.message, 'Le mot de passe actuel est incorrect');
    await request(app).put('/api/users/me/password').set('Authorization', clientToken)
      .send({ currentPassword: 'Password123', newPassword: 'Nouveau123' }).expect(200);
    assert.equal(typeof (await login('client@test.tn', 'Nouveau123')), 'string');
  });

  test('compte désactivé : connexion et accès refusés (règle 10)', async () => {
    await request(app).patch(`/api/users/${client._id}/status`).set('Authorization', adminToken)
      .send({ isActive: false }).expect(200);
    await request(app).get('/api/auth/me').set('Authorization', clientToken).expect(403);
    const res = await login('client@test.tn', 'Nouveau123');
    assert.equal(res.status, 403);
    await request(app).patch(`/api/users/${client._id}/status`).set('Authorization', adminToken)
      .send({ isActive: true }).expect(200);
  });

  test("l'admin crée un restaurant pour un restaurateur", async () => {
    const res = await request(app).post('/api/restaurants').set('Authorization', adminToken)
      .send({ nom: 'Chez R', adresse: 'Tunis', typeCuisine: 'Pizza', owner: resto._id }).expect(201);
    assert.equal(String(res.body.owner), String(resto._id));
    assert.equal(res.body.statut, 'valide');
    const mine = await request(app).get('/api/restaurants/my').set('Authorization', restoToken).expect(200);
    assert.equal(mine.body.total, 1);
  });

  test('le propriétaire doit être un restaurateur', async () => {
    await request(app).post('/api/restaurants').set('Authorization', adminToken)
      .send({ nom: 'Faux', adresse: 'Tunis', typeCuisine: 'Pizza', owner: client._id }).expect(400);
  });

  test('catégories de cuisine : admin seulement, suppression bloquée si utilisée', async () => {
    await request(app).post('/api/categories').set('Authorization', restoToken).send({ nom: 'Sushi' }).expect(403);
    const pizza = await request(app).post('/api/categories').set('Authorization', adminToken).send({ nom: 'Pizza' }).expect(201);
    // "Chez R" utilise le type de cuisine Pizza
    await request(app).delete(`/api/categories/${pizza.body._id}`).set('Authorization', adminToken).expect(400);
    const sushi = await request(app).post('/api/categories').set('Authorization', adminToken).send({ nom: 'Sushi' }).expect(201);
    await request(app).delete(`/api/categories/${sushi.body._id}`).set('Authorization', adminToken).expect(200);
  });

  test('catégorie de plats : suppression bloquée tant que des plats l’utilisent', async () => {
    const mine = await request(app).get('/api/restaurants/my').set('Authorization', restoToken);
    const restaurantId = mine.body.data[0]._id;
    const cat = await request(app).post('/api/categories').set('Authorization', restoToken)
      .send({ nom: 'Pizzas', restaurant: restaurantId }).expect(201);
    await Dish.create({ nom: 'Margherita', prix: 15, categorie: cat.body._id, restaurant: restaurantId });
    await request(app).delete(`/api/categories/${cat.body._id}`).set('Authorization', restoToken).expect(400);
    assert.equal(await Category.countDocuments({ restaurant: restaurantId }), 1);
  });
});
