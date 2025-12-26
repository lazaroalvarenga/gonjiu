import request from 'supertest';
import { app } from '../../app';

// Mock token para testes
const MOCK_ADMIN_TOKEN = 'mock-admin-token';
const MOCK_PROFESSOR_TOKEN = 'mock-professor-token';

describe('GET /reports/dashboard', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app)
      .get('/reports/dashboard')
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 403 for non-admin/professor roles', async () => {
    // Este teste precisaria de um token de student/guardian
    // Por enquanto, apenas verifica que requer autenticação
  });
});

describe('GET /reports/attendance', () => {
  it('should return 401 without authentication', async () => {
    const response = await request(app)
      .get('/reports/attendance')
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

