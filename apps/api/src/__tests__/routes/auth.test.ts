import request from 'supertest';
import { app } from '../../index';

describe('POST /auth/send-otp', () => {
  it('should return success for valid email', async () => {
    const response = await request(app)
      .post('/auth/send-otp')
      .send({ email: 'test@example.com' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
  });

  it('should return 400 for invalid email', async () => {
    const response = await request(app)
      .post('/auth/send-otp')
      .send({ email: 'invalid-email' })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});

describe('POST /auth/verify-otp', () => {
  it('should return 400 for invalid OTP', async () => {
    const response = await request(app)
      .post('/auth/verify-otp')
      .send({ email: 'test@example.com', code: '000000' })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});

describe('GET /auth/me', () => {
  it('should return 401 without token', async () => {
    const response = await request(app)
      .get('/auth/me')
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

