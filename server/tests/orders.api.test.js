const request = require('supertest');
const { createDb } = require('../src/db');
const { createApp } = require('../src/app');

function isoDaysFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const validOrder = () => ({ productName: 'Steel Bracket', quantity: 100, dueDate: isoDaysFromNow(5) });

describe('Orders API', () => {
  let db;
  let app;

  beforeEach(() => {
    db = createDb(':memory:'); // fresh, isolated DB per test
    app = createApp({ db });
  });

  afterEach(() => db.close());

  describe('POST /api/orders', () => {
    it('creates an order with status Pending and returns 201', async () => {
      const res = await request(app).post('/api/orders').send(validOrder());

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        id: expect.any(Number),
        productName: 'Steel Bracket',
        quantity: 100,
        status: 'Pending',
        priorityScore: expect.any(Number),
      });
    });

    it.each([
      ['zero quantity', { quantity: 0 }, 'quantity'],
      ['negative quantity', { quantity: -5 }, 'quantity'],
      ['non-numeric quantity', { quantity: '10' }, 'quantity'],
      ['missing product name', { productName: '   ' }, 'productName'],
      ['impossible date', { dueDate: '2030-02-30' }, 'dueDate'],
      ['past date', { dueDate: '2000-01-01' }, 'dueDate'],
    ])('rejects %s with 400', async (_label, override, field) => {
      const res = await request(app).post('/api/orders').send({ ...validOrder(), ...override });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details).toHaveProperty(field);
    });

    it('returns 400 for malformed JSON', async () => {
      const res = await request(app)
        .post('/api/orders')
        .set('Content-Type', 'application/json')
        .send('{"bad json');

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_JSON');
    });
  });

  describe('GET /api/orders', () => {
    it('returns paginated orders sorted by due date', async () => {
      await request(app).post('/api/orders').send({ ...validOrder(), dueDate: isoDaysFromNow(10) });
      await request(app).post('/api/orders').send({ ...validOrder(), dueDate: isoDaysFromNow(2) });

      const res = await request(app).get('/api/orders?limit=1');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].dueDate).toBe(isoDaysFromNow(2));
      expect(res.body.pagination).toEqual({ limit: 1, offset: 0, total: 2 });
    });

    it('rejects an invalid status filter', async () => {
      const res = await request(app).get('/api/orders?status=Shipped');
      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/orders/:id', () => {
    it('moves an order from Pending to In Progress', async () => {
      const { body } = await request(app).post('/api/orders').send(validOrder());

      const res = await request(app)
        .patch(`/api/orders/${body.data.id}`)
        .send({ status: 'In Progress' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('In Progress');
    });

    it('returns 409 for a disallowed transition', async () => {
      const { body } = await request(app).post('/api/orders').send(validOrder());

      const res = await request(app)
        .patch(`/api/orders/${body.data.id}`)
        .send({ status: 'Completed' }); // Pending -> Completed skips In Progress

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('returns 404 for an unknown order', async () => {
      const res = await request(app).patch('/api/orders/9999').send({ status: 'In Progress' });
      expect(res.status).toBe(404);
    });

    it('returns 400 for an unknown status value', async () => {
      const { body } = await request(app).post('/api/orders').send(validOrder());
      const res = await request(app).patch(`/api/orders/${body.data.id}`).send({ status: 'Done' });
      expect(res.status).toBe(400);
    });
  });
});
