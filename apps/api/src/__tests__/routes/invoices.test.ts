import request from 'supertest';
import { app } from '../../app';

// Mock token para testes
const MOCK_STUDENT_TOKEN = 'mock-student-token';
const MOCK_ADMIN_TOKEN = 'mock-admin-token';

describe('GET /invoices', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app).get('/invoices').expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

describe('GET /invoices/:id', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app).get('/invoices/test-id').expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

describe('PATCH /invoices/:id', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app)
      .patch('/invoices/test-id')
      .send({ status: 'paid' })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});
