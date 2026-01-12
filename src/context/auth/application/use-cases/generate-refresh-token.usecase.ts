import { Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { REFRESH_TOKEN_REPOSITORY } from '@/context/auth/domain/ports/refresh-token.repository.port';
import { type RefreshTokenRepositoryPort } from '@/context/auth/domain/ports/refresh-token.repository.port';
import {
  TOKEN_GENERATOR_PORT,
  type TokenGeneratorPort,
} from '@/context/auth/domain/ports/token-generator.port';

import { ConfigService } from '@nestjs/config';
import { RefreshToken } from '@/context/auth/domain/entities/refresh-token.entity';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from '@/context/user/domain/ports/password-hasher.port';
import { parseExpiryToDays } from '@/shared/utils/parse-expiry.util';

@Injectable()
export class GenerateRefreshTokenUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshRepo: RefreshTokenRepositoryPort,
    @Inject(TOKEN_GENERATOR_PORT)
    private readonly tokenGenerator: TokenGeneratorPort,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly hasher: PasswordHasherPort,
    private readonly config: ConfigService,
  ) {}

  /**
   * Genera, hashea y persiste un refresh token para un usuario.
   * Devuelve el token plano (para set-cookie) y el jti guardado.
   */
  async execute(userId: string) {
    const jti = uuidv4();
    const payload = { sub: userId, jti, type: 'refresh' };

    const refreshSecret = this.config.get<string>('jwtRefresh.secret');
    const refreshExpires = this.config.get<string>('jwtRefresh.expiresIn');

    const refreshToken = this.tokenGenerator.sign(payload, {
      secret: refreshSecret,
      expiresIn: refreshExpires,
    });

    const tokenHash = await this.hasher.hash(refreshToken);
    const expiresAtReal = dayjs()
      .add(parseExpiryToDays(refreshExpires), 'day')
      .toDate();

    const domainToken = new RefreshToken(
      null,
      jti,
      userId,
      tokenHash,
      expiresAtReal,
      false,
    );

    await this.refreshRepo.save(domainToken);

    return { refreshToken, jti, expiresAt: expiresAtReal };
  }
}
