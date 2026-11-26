import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/auth.service';
import { JwtAuthGuard } from '../src/modules/auth/guards/jwt-auth.guard';

describe('AuthController (e2e contract)', () => {
  let app: INestApplication;
  const authService = {
    register: jest.fn().mockResolvedValue({ user: { id: 'u1', email: 'test@example.com' }, tokens: { accessToken: 'a', refreshToken: 'r' } }),
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn().mockResolvedValue({ success: true }),
    getMe: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' })
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }]
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: (context) => {
        context.switchToHttp().getRequest().user = { userId: 'u1', email: 'test@example.com' };
        return true;
      } })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => app.close());

  it('registers with valid input', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'test@example.com', password: 'a-strong-password-123', displayName: 'Test' })
      .expect(201);
    expect(authService.register).toHaveBeenCalled();
  });

  it('rejects a weak password', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'test@example.com', password: 'weak' })
      .expect(400);
  });

  it('returns current user for authenticated request', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(200);
  });

  it('logs out', async () => {
    await request(app.getHttpServer()).post('/api/v1/auth/logout').send({ refreshToken: 'x'.repeat(40) }).expect(201);
  });
});
