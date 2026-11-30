import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common'
import type { Request, Response } from 'express'
import { AuthService } from './auth.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { AuthenticatedUser, AuthRequest } from './auth.types'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') async register(@Body() input: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.register(input)
    this.setCookies(response, result.accessToken, result.refreshToken)
    return { user: result.user }
  }
  @Post('login') async login(@Body() input: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(input.email, input.password)
    this.setCookies(response, result.accessToken, result.refreshToken)
    return { user: result.user }
  }
  @Post('refresh') async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.refresh(request.cookies?.wp_refresh)
    this.setCookies(response, result.accessToken, result.refreshToken)
    return { user: result.user }
  }
  @Post('logout') async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(request.cookies?.wp_refresh)
    this.clearCookies(response)
    return { success: true }
  }
  @UseGuards(AccessTokenGuard) @Get('me') me(@CurrentUser() user: AuthenticatedUser) {
    return { user }
  }

  private setCookies(response: Response, accessToken: string, refreshToken: string) {
    const secure = process.env.NODE_ENV === 'production'
    response.cookie('wp_access', accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'strict',
      path: '/',
      maxAge: 15 * 60 * 1000,
    })
    response.cookie('wp_refresh', refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'strict',
      path: '/api/v1/auth',
      maxAge: 30 * 86400000,
    })
  }
  private clearCookies(response: Response) {
    const secure = process.env.NODE_ENV === 'production'
    response.clearCookie('wp_access', { httpOnly: true, secure, sameSite: 'strict', path: '/' })
    response.clearCookie('wp_refresh', { httpOnly: true, secure, sameSite: 'strict', path: '/api/v1/auth' })
  }
}
