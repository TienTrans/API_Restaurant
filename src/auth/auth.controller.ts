import { Controller, Post, Body, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginBody, type LoginDto } from './dto/login.dto';
import {
  RefreshTokenBody,
  type RefreshTokenDto,
} from './dto/refresh-token.dto';
import { LogoutBody, type LogoutDto } from './dto/logout.dto';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { RoleType } from 'src/types/jwt.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @UsePipes(new ZodValidationPipe(LoginBody))
  async login(@Body() loginDto: LoginDto) {
    const { account, accessToken, refreshToken } =
      await this.authService.login(loginDto);
    return {
      message: 'Đăng nhập thành công',
      data: {
        accessToken,
        refreshToken,
        account: {
          id: account.id,
          name: account.name,
          email: account.email,
          role: account.role as RoleType,
          avatar: account.avatar,
        },
      },
    };
  }

  @Post('refresh-token')
  @UsePipes(new ZodValidationPipe(RefreshTokenBody))
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    const { accessToken, refreshToken } =
      await this.authService.refreshToken(refreshTokenDto);
    return {
      message: 'Làm mới token thành công',
      data: {
        accessToken,
        refreshToken,
      },
    };
  }

  @Post('logout')
  @UsePipes(new ZodValidationPipe(LogoutBody))
  async logout(@Body() logoutDto: LogoutDto) {
    const message = await this.authService.logout(logoutDto);
    return {
      message,
    };
  }
}
