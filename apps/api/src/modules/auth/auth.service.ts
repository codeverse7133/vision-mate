import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshSession } from './entities/refresh-session.entity';
import { User } from './entities/user.entity';

type RequestContext = { userAgent?: string; ipAddress?: string };
type TokenPair = { accessToken: string; refreshToken: string; tokenType: 'Bearer'; expiresIn: number };

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(RefreshSession) private readonly sessions: Repository<RefreshSession>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto, context: RequestContext): Promise<{ user: object; tokens: TokenPair }> {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.users.findOne({ where: { email } });
    if (exists) throw new ConflictException({ code: 'EMAIL_ALREADY_REGISTERED', message: 'Email is already registered.' });

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: Number(this.config.get('ARGON2_MEMORY_COST', 19456)),
      timeCost: Number(this.config.get('ARGON2_TIME_COST', 2)),
      parallelism: Number(this.config.get('ARGON2_PARALLELISM', 1))
    });

    const user = await this.users.save(
      this.users.create({
        email,
        passwordHash,
        displayName: dto.displayName?.trim() || null
      })
    );
    const tokens = await this.issueTokenPair(user, context);
    return { user: this.publicUser(user), tokens };
  }

  async login(dto: LoginDto, context: RequestContext): Promise<{ user: object; tokens: TokenPair }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .andWhere('user.deletedAt IS NULL')
      .getOne();

    const valid = user ? await argon2.verify(user.passwordHash, dto.password).catch(() => false) : false;
    if (!user || !valid || user.status !== 'active') {
      throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' });
    }

    const tokens = await this.issueTokenPair(user, context);
    return { user: this.publicUser(user), tokens };
  }

  async refresh(refreshToken: string, context: RequestContext): Promise<{ tokens: TokenPair }> {
    const parsed = this.parseRefreshToken(refreshToken);
    if (!parsed) throw new UnauthorizedException({ code: 'INVALID_REFRESH_TOKEN', message: 'Refresh token is invalid.' });

    const session = await this.sessions.findOne({
      where: { id: parsed.sessionId },
      relations: { user: true }
    });

    const suppliedHash = this.hashToken(refreshToken);
    const storedHash = session?.tokenHash ?? '0'.repeat(64);
    const matches = timingSafeEqual(Buffer.from(suppliedHash), Buffer.from(storedHash));

    if (!session || !matches || session.revokedAt || session.expiresAt <= new Date() || session.user.status !== 'active') {
      if (session && session.revokedAt === null && !matches) {
        // A token/session mismatch is suspicious. Revoke the presented session.
        session.revokedAt = new Date();
        await this.sessions.save(session);
      }
      throw new UnauthorizedException({ code: 'INVALID_REFRESH_TOKEN', message: 'Refresh token is invalid or expired.' });
    }

    const newTokens = await this.issueTokenPair(session.user, context);
    const newSessionId = this.parseRefreshToken(newTokens.refreshToken)!.sessionId;
    session.revokedAt = new Date();
    session.replacedBySessionId = newSessionId;
    await this.sessions.save(session);
    return { tokens: newTokens };
  }

  async logout(refreshToken?: string): Promise<{ success: true }> {
    if (refreshToken) {
      const parsed = this.parseRefreshToken(refreshToken);
      if (parsed) {
        const session = await this.sessions.findOne({ where: { id: parsed.sessionId } });
        if (session && timingSafeEqual(Buffer.from(session.tokenHash), Buffer.from(this.hashToken(refreshToken)))) {
          session.revokedAt = session.revokedAt ?? new Date();
          await this.sessions.save(session);
        }
      }
    }
    return { success: true };
  }

  async getMe(userId: string): Promise<object> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.publicUser(user);
  }

  private async issueTokenPair(user: User, context: RequestContext): Promise<TokenPair> {
    const accessTtl = this.config.get<string>('JWT_ACCESS_TTL', '15m');
    const expiresIn = this.parseDurationSeconds(accessTtl);
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
    const sessionId = randomBytes(16).toString('hex');
    const secret = randomBytes(48).toString('base64url');
    const refreshToken = `${sessionId}.${secret}`;
    const days = Number(this.config.get('REFRESH_TOKEN_TTL_DAYS', 30));

    await this.sessions.save(
      this.sessions.create({
        id: this.hexToUuid(sessionId),
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        userAgent: context.userAgent?.slice(0, 500) ?? null,
        ipAddress: context.ipAddress?.slice(0, 64) ?? null
      })
    );

    return { accessToken, refreshToken, tokenType: 'Bearer', expiresIn };
  }

  private parseRefreshToken(token: string): { sessionId: string } | null {
    const [id] = token.split('.');
    if (!id || !/^[a-f0-9]{32}$/.test(id)) return null;
    return { sessionId: this.hexToUuid(id) };
  }

  private hexToUuid(hex: string): string {
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private parseDurationSeconds(value: string): number {
    const match = /^([0-9]+)(s|m|h|d)$/.exec(value);
    if (!match) return 900;
    const amount = Number(match[1]);
    return amount * ({ s: 1, m: 60, h: 3600, d: 86400 } as const)[match[2] as 's' | 'm' | 'h' | 'd'];
  }

  private publicUser(user: User): object {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      status: user.status,
      createdAt: user.createdAt
    };
  }
}
