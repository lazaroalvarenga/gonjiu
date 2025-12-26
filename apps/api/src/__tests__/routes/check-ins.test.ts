import request from 'supertest';
import { app } from '../../index';

// Mock token para testes (você precisará gerar tokens válidos)
const MOCK_STUDENT_TOKEN = 'mock-student-token';
const MOCK_ADMIN_TOKEN = 'mock-admin-token';

describe('POST /check-ins', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app)
      .post('/check-ins')
      .send({
        class_occurrence_id: 'test-id',
      })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 for missing class_occurrence_id', async () => {
    const response = await request(app)
      .post('/check-ins')
      .set('Authorization', `Bearer ${MOCK_STUDENT_TOKEN}`)
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});

describe('GET /check-ins', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app).get('/check-ins').expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

describe('GET /check-ins/validate/:id', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app)
      .get('/check-ins/validate/test-id')
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});
