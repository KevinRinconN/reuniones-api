import { LoginUseCase } from '@/context/auth/application/use-cases/login.usecase';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { LoginUserDto } from '../dtos/login-user.dto';
import { UserRole } from '@/context/user/domain/dtos/user-role.enum';
import { CurrentUser, PublicRoute, RequirePermission } from '../../decorators';
import { UserHttpMapper } from '@/context/user/infrastructure/rest/mappers/user-http.mapper';
import { ResponseHandler } from '@/shared/http/response/response-handler';
import { RotateRefreshTokenUseCase } from '@/context/auth/application/use-cases/rotate-refresh-token.usecase';
import { ConfigService } from '@nestjs/config';
import type { Response, Request } from 'express';
import {
  parseExpiryToMillis,
  parseExpiryToSeconds,
} from '@/shared/utils/parse-expiry.util';
import {
  clearRefreshCookie,
  setRefreshCookie,
} from '../../utils/refresh-cookie.util';
import { LogoutUseCase } from '@/context/auth/application/use-cases/logout.usecase';
import { User } from '@/context/user/domain/dtos/user';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUsecase: LogoutUseCase,
    private readonly rotateRefreshTokenUseCase: RotateRefreshTokenUseCase,
    private readonly config: ConfigService,
  ) {}

  @Post('login')
  @PublicRoute()
  async loginUser(
    @Body() loginUserDto: LoginUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.loginUseCase.execute(loginUserDto);

    const maxAge = parseExpiryToMillis(
      this.config.get<string>('jwtRefresh.expiresIn'),
    );
    setRefreshCookie(res, refreshToken, maxAge);

    const accessExpiresIn = parseExpiryToSeconds(
      this.config.get<string>('JWT_EXPIRES_IN', '15m'),
    );

    return ResponseHandler.success('User successfully logged in', {
      user: UserHttpMapper.toResponse(user),
      access_token: accessToken,
      expires_in: accessExpiresIn,
    });
  }

  @Post('refresh')
  @PublicRoute()
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const incoming = req.cookies['refresh_token'];
    if (!incoming) {
      throw new BadRequestException('No refresh token provided');
    }

    const { accessToken, refreshToken } =
      await this.rotateRefreshTokenUseCase.execute(incoming);

    const maxAge = parseExpiryToMillis(
      this.config.get<string>('jwtRefresh.expiresIn'),
    );
    setRefreshCookie(res, refreshToken, maxAge);

    const accessExpiresIn = parseExpiryToSeconds(
      this.config.get<string>('JWT_EXPIRES_IN', '15m'),
    );

    return ResponseHandler.success('Refresh token successfully rotated', {
      access_token: accessToken,
      expires_in: accessExpiresIn,
    });
  }

  @Get('status')
  async status(@CurrentUser() user: User) {
    return ResponseHandler.success('User is authenticated', {
      user: UserHttpMapper.toResponse(user),
    });
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const incomingRefreshToken = req.cookies['refresh_token'];

    if (!incomingRefreshToken) {
      throw new BadRequestException('No refresh token provided');
    }

    await this.logoutUsecase.execute(incomingRefreshToken);

    clearRefreshCookie(res);

    return ResponseHandler.success('Logged out from this device');
  }

  @Get('private')
  @RequirePermission(UserRole.SUPERADMIN)
  testingPrivateRoute() {
    return {
      ok: true,
      message: 'hola',
    };
  }

  @Get('private3')
  testingPrivateRoute3() {
    return {
      ok: true,
      message: 'hola',
    };
  }
}
