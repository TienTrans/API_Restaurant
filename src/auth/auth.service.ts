import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RoleType, TokenPayload } from 'src/types/jwt.types';
import { EntityError } from 'src/common/exceptions/custom.exceptions';
import { comparePassword } from 'src/utils/crypto';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import envConfig from 'src/config';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';
import { TokenType } from 'src/constants/type';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}
  async login(data: LoginDto) {
    const account = await this.prisma.account.findUnique({
      where: {
        email: data.email,
      },
    });
    if (!account) {
      throw new EntityError([
        { field: 'email', message: 'Email không tồn tại' },
      ]);
    }
    const isPasswordMatch = await comparePassword(
      data.password,
      account.password,
    );
    if (!isPasswordMatch) {
      throw new EntityError([
        { field: 'password', message: 'Email hoặc mật khẩu không đúng' },
      ]);
    }
    const payload = {
      userId: account.id,
      role: account.role as RoleType,
    };

    const accessToken = await this.jwtService.signAsync(
      { ...payload, tokenType: TokenType.AccessToken },
      {
        expiresIn: envConfig.ACCESS_TOKEN_EXPIRES_IN,
        secret: envConfig.ACCESS_TOKEN_SECRET,
        algorithm: 'HS256',
      } as JwtSignOptions,
    );

    const refreshToken = await this.jwtService.signAsync(
      { ...payload, tokenType: TokenType.RefreshToken },
      {
        expiresIn: envConfig.REFRESH_TOKEN_EXPIRES_IN,
        secret: envConfig.REFRESH_TOKEN_SECRET,
        algorithm: 'HS256',
      } as JwtSignOptions,
    );
    const decodedRefreshToken = await this.jwtService.verifyAsync<TokenPayload>(
      refreshToken,
      {
        secret: envConfig.REFRESH_TOKEN_SECRET,
        algorithms: ['HS256'],
      },
    );

    const refreshTokenExpiresAt = new Date(decodedRefreshToken.exp * 1000);
    await this.prisma.refreshToken.create({
      data: {
        accountId: account.id,
        token: refreshToken,
        expiresAt: refreshTokenExpiresAt,
      },
    });
    return {
      account,
      accessToken,
      refreshToken,
    };
  }

  // Refresh token để lấy access token mới
  async refreshToken(data: RefreshTokenDto) {
    let decodedRefreshToken: TokenPayload;
    try {
      decodedRefreshToken = await this.jwtService.verifyAsync<TokenPayload>(
        data.refreshToken,
        {
          secret: envConfig.REFRESH_TOKEN_SECRET,
          algorithms: ['HS256'],
        },
      );
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    // Tìm refresh token trong database
    const refreshTokenDoc = await this.prisma.refreshToken.findUnique({
      where: {
        token: data.refreshToken,
      },
      include: {
        account: true,
      },
    });

    if (!refreshTokenDoc) {
      throw new UnauthorizedException('Refresh token không tồn tại');
    }

    const account = refreshTokenDoc.account;

    // Tạo access token mới
    const payload = {
      sub: account.id,
      userId: account.id,
      role: account.role as RoleType,
    };

    const newAccessToken = await this.jwtService.signAsync({ ...payload }, {
      expiresIn: envConfig.ACCESS_TOKEN_EXPIRES_IN,
      secret: envConfig.ACCESS_TOKEN_SECRET,
      algorithm: 'HS256',
    } as JwtSignOptions);

    // Tạo refresh token mới với exp giống cũ
    const newRefreshToken = await this.jwtService.signAsync(
      { ...payload, exp: decodedRefreshToken.exp },
      {
        secret: envConfig.REFRESH_TOKEN_SECRET,
        algorithm: 'HS256',
      } as JwtSignOptions,
    );

    // Xóa refresh token cũ và tạo mới
    await this.prisma.refreshToken.delete({
      where: {
        token: data.refreshToken,
      },
    });

    await this.prisma.refreshToken.create({
      data: {
        accountId: account.id,
        token: newRefreshToken,
        expiresAt: refreshTokenDoc.expiresAt,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  // Logout - xóa refresh token khỏi database
  async logout(data: LogoutDto) {
    await this.prisma.refreshToken.delete({
      where: {
        token: data.refreshToken,
      },
    });
    return 'Đăng xuất thành công';
  }
}
