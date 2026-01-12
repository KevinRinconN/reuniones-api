import { Inject, UnauthorizedException } from '@nestjs/common';
import {
  TOKEN_GENERATOR_PORT,
  type TokenGeneratorPort,
} from '../../domain/ports/token-generator.port';
import {
  REFRESH_TOKEN_REPOSITORY,
  type RefreshTokenRepositoryPort,
} from '../../domain/ports/refresh-token.repository.port';
import { ConfigService } from '@nestjs/config';

export class LogoutUseCase {
  constructor(
    @Inject(TOKEN_GENERATOR_PORT)
    private readonly tokenGenerator: TokenGeneratorPort,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshRepo: RefreshTokenRepositoryPort,
    private readonly config: ConfigService,
  ) {}

  async execute(refreshToken: string) {
    const payload = this.tokenGenerator.verify(refreshToken, {
      secret: this.config.get<string>('jwtRefresh.secret'),
    });

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenEntity = await this.refreshRepo.findByJti(payload.jti);
    if (!tokenEntity || tokenEntity.revoked) {
      throw new UnauthorizedException('Refresh token already revoked');
    }

    await this.refreshRepo.revokeChain(payload.jti);
  }
}
