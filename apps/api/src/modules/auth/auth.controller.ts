import { Body, Controller, Get, Headers, Ip, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser, CurrentUser } from './decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto, @Headers('user-agent') userAgent: string, @Ip() ipAddress: string) {
    return this.auth.register(dto, { userAgent, ipAddress });
  }

  @Post('login')
  login(@Body() dto: LoginDto, @Headers('user-agent') userAgent: string, @Ip() ipAddress: string) {
    return this.auth.login(dto, { userAgent, ipAddress });
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshDto, @Headers('user-agent') userAgent: string, @Ip() ipAddress: string) {
    return this.auth.refresh(dto.refreshToken, { userAgent, ipAddress });
  }

  @Post('logout')
  logout(@Body() dto: Partial<RefreshDto>) {
    return this.auth.logout(dto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.auth.getMe(user.userId);
  }
}
