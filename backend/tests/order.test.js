// Tests d'intégration : authentification (Étudiant 1) + commandes (Étudiant 4).
// Lancer : npm test  (MongoDB local sur 127.0.0.1:27017). Base "foodexpress_test", supprimée à la fin.
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/foodexpress_test';
process.env.JWT_SECRET = 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../server');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Dish = require('../models/Dish');

let clientToken, restoToken, otherToken, resto, pizza, cola, thon, orderId;

const login = async (email) => {
  const res = await request(app).post('/api/auth/login').send({ email, password: 'Password123' }).expect(200);
  return `Bearer ${res.body.token}`;
};

describe('auth + orders', () => {
  before(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();

    // Inscription d'un client par l'API (rôle client par défaut)
    const reg = await request(app).post('/api/auth/register').send({
      nom: 'Ali', prenom: 'Ahmed', email: 'client@test.tn', telephone: '22123456',
      password: 'Password123', confirmPassword: 'Password123'
    }).expect(201);
    assert.equal(reg.body.user.role, 'client');

    // Restaurateurs créés directement en base
    const hash = await require('bcryptjs').hash('Password123', 4);
    const [owner, other] = await User.create([
      { nom: 'R', prenom: 'One', email: 'resto@test.tn', password: hash, role: 'restaurateur' },
      { nom: 'R', prenom: 'Two', email: 'other@test.tn', password: hash, role: 'restaurateur' }
    ]);
    resto = await Restaurant.create({ nom: 'Pizza House', adresse: 'Centre', typeCuisine: 'Italien', fraisLivraison: 5, statut: 'valide', owner: owner._id });
    const cat = await Category.create({ nom: 'Pizzas', restaurant: resto._id });
    [pizza, cola, thon] = await Dish.create([
      { nom: 'Pizza Margherita', prix: 15, categorie: cat._id, restaurant: resto._id },
      { nom: 'Coca-Cola', prix: 3, categorie: cat._id, restaurant: resto._id },
      { nom: 'Pizza Thon', prix: 16, disponible: false, categorie: cat._id, restaurant: resto._id }
    ]);

    clientToken = await login('client@test.tn');
    restoToken = await login('resto@test.tn');
    otherToken = await login('other@test.tn');
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  test('register refuses a duplicate email (règle 1)', async () => {
    await request(app).post('/api/auth/register').send({
      nom: 'X', prenom: 'Y', email: 'client@test.tn', telephone: '22123456',
      password: 'Password123', confirmPassword: 'Password123'
    }).expect(409);
  });

  test('an order needs a logged-in user (règle 2)', async () => {
    await request(app).post('/api/orders').send({}).expect(401);
  });

  test('the server computes the total and ignores prices sent by Angular (règle 6)', async () => {
    const res = await request(app).post('/api/orders').set('Authorization', clientToken).send({
      restaurant: resto._id,
      articles: [
        { plat: pizza._id, quantite: 2, prixUnitaire: 1 }, // prix falsifié, ignoré
        { plat: cola._id, quantite: 1 }
      ],
      adresseLivraison: 'Avenue Habib Bourguiba',
      total: 1
    }).expect(201);
    assert.equal(res.body.order.sousTotal, 33);
    assert.equal(res.body.order.fraisLivraison, 5);
    assert.equal(res.body.order.total, 38);
    assert.equal(res.body.order.articles[0].nom, 'Pizza Margherita');
    orderId = res.body.order._id;
  });

  test('unavailable dish, empty order and quantity 0 are refused (règles 3, 4, 5)', async () => {
    const base = { restaurant: resto._id, adresseLivraison: 'X' };
    await request(app).post('/api/orders').set('Authorization', clientToken).send({ ...base, articles: [{ plat: thon._id, quantite: 1 }] }).expect(400);
    await request(app).post('/api/orders').set('Authorization', clientToken).send({ ...base, articles: [] }).expect(400);
    await request(app).post('/api/orders').set('Authorization', clientToken).send({ ...base, articles: [{ plat: pizza._id, quantite: 0 }] }).expect(400);
  });

  test('client sees his orders, restaurateur sees orders of his restaurants', async () => {
    const mine = await request(app).get('/api/orders/my-orders').set('Authorization', clientToken).expect(200);
    assert.equal(mine.body.length, 1);
    const resto1 = await request(app).get('/api/orders/restaurant').set('Authorization', restoToken).expect(200);
    assert.equal(resto1.body.length, 1);
    const resto2 = await request(app).get('/api/orders/restaurant').set('Authorization', otherToken).expect(200);
    assert.equal(resto2.body.length, 0);
  });

  test('status follows the life cycle and only the owner can change it (règles 7, 8, 9)', async () => {
    const put = (token, statut) => request(app).put(`/api/orders/${orderId}/status`).set('Authorization', token).send({ statut });
    await put(otherToken, 'acceptee').expect(403);
    await put(clientToken, 'acceptee').expect(403);
    await put(restoToken, 'livree').expect(400); // on ne saute pas d'étape
    for (const s of ['acceptee', 'en_preparation', 'en_livraison', 'livree']) await put(restoToken, s).expect(200);
    await put(restoToken, 'annulee').expect(400); // commande livrée : plus modifiable
  });

  test('dashboard stats (Étudiant 5)', async () => {
    const res = await request(app).get('/api/dashboard/restaurant').set('Authorization', restoToken).expect(200);
    assert.equal(res.body.totalOrders, 1);
    assert.equal(res.body.revenue, 38);
    assert.equal(res.body.popularDishes[0].name, 'Pizza Margherita');
    assert.equal(res.body.popularDishes[0].quantity, 2);
    const other = await request(app).get('/api/dashboard/restaurant').set('Authorization', otherToken).expect(200);
    assert.equal(other.body.totalOrders, 0);
    await request(app).get('/api/dashboard/admin').set('Authorization', restoToken).expect(403);
  });

  test('order details are private', async () => {
    await request(app).get(`/api/orders/${orderId}`).set('Authorization', restoToken).expect(200);
    await request(app).get(`/api/orders/${orderId}`).set('Authorization', otherToken).expect(403);
  });

  test('a deactivated user can no longer use the API (règle 10)', async () => {
    await User.updateOne({ email: 'client@test.tn' }, { isActive: false });
    await request(app).get('/api/orders/my-orders').set('Authorization', clientToken).expect(403);
    await request(app).post('/api/auth/login').send({ email: 'client@test.tn', password: 'Password123' }).expect(403);
  });
});
