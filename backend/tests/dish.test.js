// Étudiant 3 : tests API de /api/dishes. Lancer : npm test  (MongoDB local sur 127.0.0.1:27017)
// Uses its own database "foodexpress_s3_test", dropped at the end.
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/foodexpress_s3_test';
process.env.JWT_SECRET = 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../server');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Dish = require('../models/Dish');
const { UPLOAD_DIR } = require('../middleware/upload');

const token = (user) => `Bearer ${jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET)}`;
// 1x1 transparent PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

let owner, other, admin, client, resto, restoB, catPizza, catDrinks, catB, margherita, cola;

describe('/api/dishes', () => {
before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();
  const u = (email, role) => ({ nom: 'T', prenom: 'T', email, role, password: 'x' });
  [owner, other, admin, client] = await User.create([
    u('owner@t.tn', 'restaurateur'), u('other@t.tn', 'restaurateur'), u('admin@t.tn', 'admin'), u('client@t.tn', 'client'),
  ]);
  [resto, restoB] = await Restaurant.create([
    { nom: 'Pizza House', adresse: 'Centre-ville', typeCuisine: 'Italien', statut: 'valide', owner: owner._id, fraisLivraison: 5 },
    { nom: 'Other Place', adresse: 'Lac', typeCuisine: 'Tunisien', statut: 'valide', owner: other._id, fraisLivraison: 3 },
  ]);
  [catPizza, catDrinks, catB] = await Category.create([
    { nom: 'Pizzas', restaurant: resto._id },
    { nom: 'Boissons', restaurant: resto._id },
    { nom: 'Plats', restaurant: restoB._id },
  ]);
  [margherita, cola] = await Dish.create([
    { nom: 'Pizza Margherita', prix: 15, categorie: catPizza._id, restaurant: resto._id },
    { nom: 'Coca-Cola', prix: 3, categorie: catDrinks._id, restaurant: resto._id, disponible: false },
    { nom: 'Couscous', prix: 20, categorie: catB._id, restaurant: restoB._id },
  ]);
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('GET /api/dishes?restaurant= lists only that restaurant, paginated, with category name', async () => {
  const res = await request(app).get(`/api/dishes?restaurant=${resto._id}`).expect(200);
  assert.equal(res.body.total, 2);
  assert.equal(res.body.page, 1);
  assert.ok(res.body.data.every((d) => String(d.restaurant) === String(resto._id)));
  assert.ok(res.body.data[0].categorie.nom);
});

test('GET /api/dishes filters by disponible and searches by name', async () => {
  const dispo = await request(app).get(`/api/dishes?restaurant=${resto._id}&disponible=true`).expect(200);
  assert.deepEqual(dispo.body.data.map((d) => d.nom), ['Pizza Margherita']);
  const search = await request(app).get('/api/dishes?q=coca').expect(200);
  assert.deepEqual(search.body.data.map((d) => d.nom), ['Coca-Cola']);
});

test('GET with invalid ids returns 400, unknown dish 404', async () => {
  await request(app).get('/api/dishes?restaurant=abc').expect(400);
  await request(app).get('/api/dishes/abc').expect(400);
  await request(app).get(`/api/dishes/${new mongoose.Types.ObjectId()}`).expect(404);
  await request(app).get(`/api/dishes/${margherita._id}`).expect(200);
});

test('POST requires auth and the restaurateur/admin role', async () => {
  const body = { nom: 'Pizza Thon', prix: 16, categorie: catPizza._id, restaurant: resto._id };
  await request(app).post('/api/dishes').send(body).expect(401);
  await request(app).post('/api/dishes').set('Authorization', token(client)).send(body).expect(403);
});

test('POST: a restaurateur cannot add dishes to someone else\'s restaurant', async () => {
  const res = await request(app).post('/api/dishes').set('Authorization', token(other))
    .send({ nom: 'Intrus', prix: 1, categorie: catPizza._id, restaurant: resto._id }).expect(403);
  assert.match(res.body.message, /propres restaurants/);
});

test('POST: owner creates a dish; admin can too', async () => {
  const res = await request(app).post('/api/dishes').set('Authorization', token(owner))
    .send({ nom: 'Pizza Thon', prix: 16, categorie: catPizza._id, restaurant: resto._id }).expect(201);
  assert.equal(res.body.nom, 'Pizza Thon');
  assert.equal(res.body.disponible, true);
  assert.equal(res.body.categorie.nom, 'Pizzas');
  await request(app).post('/api/dishes').set('Authorization', token(admin))
    .send({ nom: 'Fanta', prix: 3, categorie: catDrinks._id, restaurant: resto._id }).expect(201);
});

test('POST rejects a category from another restaurant and invalid prices', async () => {
  const auth = token(owner);
  const base = { nom: 'X', categorie: catPizza._id, restaurant: resto._id };
  await request(app).post('/api/dishes').set('Authorization', auth).send({ ...base, prix: 5, categorie: catB._id }).expect(400);
  await request(app).post('/api/dishes').set('Authorization', auth).send({ ...base }).expect(400);
  await request(app).post('/api/dishes').set('Authorization', auth).send({ ...base, prix: -2 }).expect(400);
  await request(app).post('/api/dishes').set('Authorization', auth).send({ ...base, prix: 'abc' }).expect(400);
});

test('POST multipart uploads an image that is then served from /uploads', async () => {
  const res = await request(app).post('/api/dishes').set('Authorization', token(owner))
    .field('nom', 'Pizza Photo').field('prix', '17').field('disponible', 'false')
    .field('categorie', String(catPizza._id)).field('restaurant', String(resto._id))
    .attach('image', PNG, { filename: 'pizza.png', contentType: 'image/png' })
    .expect(201);
  assert.match(res.body.image, /^\/uploads\/dishes\/.+\.png$/);
  assert.equal(res.body.prix, 17);
  assert.equal(res.body.disponible, false);
  await request(app).get(res.body.image).expect(200);

  // deleting the dish removes the file
  await request(app).delete(`/api/dishes/${res.body._id}`).set('Authorization', token(owner)).expect(200);
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(fs.existsSync(path.join(UPLOAD_DIR, path.basename(res.body.image))), false);
});

test('POST multipart rejects non-image files', async () => {
  await request(app).post('/api/dishes').set('Authorization', token(owner))
    .field('nom', 'Bad').field('prix', '1').field('categorie', String(catPizza._id)).field('restaurant', String(resto._id))
    .attach('image', Buffer.from('hello'), { filename: 'x.txt', contentType: 'text/plain' })
    .expect(400);
});

test('PUT: owner changes price and category; others get 403; restaurant cannot change', async () => {
  const url = `/api/dishes/${margherita._id}`;
  const res = await request(app).put(url).set('Authorization', token(owner)).send({ prix: 14.5, description: 'Classique' }).expect(200);
  assert.equal(res.body.prix, 14.5);
  assert.equal(res.body.description, 'Classique');
  await request(app).put(url).set('Authorization', token(other)).send({ prix: 1 }).expect(403);
  await request(app).put(url).set('Authorization', token(owner)).send({ restaurant: restoB._id }).expect(400);
  await request(app).put(url).set('Authorization', token(owner)).send({ categorie: catB._id }).expect(400);
  const moved = await request(app).put(url).set('Authorization', token(owner)).send({ categorie: catDrinks._id }).expect(200);
  assert.equal(moved.body.categorie.nom, 'Boissons');
});

test('PATCH /:id/disponibilite toggles availability (owner only)', async () => {
  const url = `/api/dishes/${cola._id}/disponibilite`;
  await request(app).patch(url).set('Authorization', token(other)).send({ disponible: true }).expect(403);
  await request(app).patch(url).set('Authorization', token(owner)).send({ disponible: 'maybe' }).expect(400);
  const res = await request(app).patch(url).set('Authorization', token(owner)).send({ disponible: true }).expect(200);
  assert.equal(res.body.disponible, true);
});

test('DELETE: others get 403, owner deletes, then 404', async () => {
  const url = `/api/dishes/${cola._id}`;
  await request(app).delete(url).set('Authorization', token(other)).expect(403);
  await request(app).delete(url).set('Authorization', token(owner)).expect(200);
  await request(app).get(url).expect(404);
});
});
