import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const users: any = {
    findOne: jest.fn(),
    create: jest.fn((value) => value),
    save: jest.fn(async (value) => ({ id: 'user-id', createdAt: new Date(), ...value })),
    createQueryBuilder: jest.fn()
  };
  const sessions: any = {
    create: jest.fn((value) => value),
    save: jest.fn(async (value) => value),
    findOne: jest.fn()
  };
  const jwt: any = { signAsync: jest.fn().mockResolvedValue('access.jwt.token') };
  const config: any = { get: jest.fn((key, fallback) => fallback), getOrThrow: jest.fn() };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(users, sessions, jwt, config);
  });

  it('rejects duplicate email', async () => {
    users.findOne.mockResolvedValue({ id: 'existing' });
    await expect(service.register({ email: 'A@EXAMPLE.COM', password: 'long-password-123' }, {}))
      .rejects.toThrow('Email is already registered.');
  });

  it('creates a user and refresh session', async () => {
    users.findOne.mockResolvedValue(null);
    const result = await service.register({ email: 'A@EXAMPLE.COM', password: 'long-password-123' }, {});
    expect(result.user).toHaveProperty('email', 'a@example.com');
    expect(result.tokens.accessToken).toBe('access.jwt.token');
    expect(sessions.save).toHaveBeenCalled();
  });
});
