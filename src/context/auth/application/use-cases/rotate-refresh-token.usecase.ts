import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  TOKEN_GENERATOR_PORT,
  type TokenGeneratorPort,
} from '../../domain/ports/token-generator.port';
import {
  REFRESH_TOKEN_REPOSITORY,
  type RefreshTokenRepositoryPort,
} from '../../domain/ports/refresh-token.repository.port';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from '@/context/user/domain/ports/password-hasher.port';
import { GenerateRefreshTokenUseCase } from './generate-refresh-token.usecase';
import {
  USER_REPOSITORY,
  type UserRepositoryPort,
} from '@/context/user/domain/ports/repositories/user.repository';

@Injectable()
export class RotateRefreshTokenUseCase {
  constructor(
    @Inject(TOKEN_GENERATOR_PORT)
    private readonly tokenGenerator: TokenGeneratorPort,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshRepo: RefreshTokenRepositoryPort,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
    @Inject(PASSWORD_HASHER_PORT) private readonly hasher: PasswordHasherPort,
    private readonly config: ConfigService,
    private readonly generateRefresh: GenerateRefreshTokenUseCase,
  ) {}

  async execute(incomingRefreshToken: string) {
    // 1) Verify signature with refresh secret
    let payload: any;
    try {
      payload = this.tokenGenerator.verify(incomingRefreshToken, {
        secret: this.config.get<string>('jwtRefresh.secret'),
      });
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.type !== 'refresh')
      throw new UnauthorizedException('Invalid token type');

    const { jti, sub: userId } = payload;

    // 2) Load stored record
    const stored = await this.refreshRepo.findByJti(jti);
    if (!stored || stored.revoked)
      throw new UnauthorizedException('Refresh token revoked');

    // 2.5) Ensure user still exists  ⬅️⬅️⬅️
    const user = await this.userRepository.findById(userId);
    if (!user) {
      await this.refreshRepo.revokeAllForUser(userId);
      throw new UnauthorizedException('User no longer exists');
    }

    // 3) Compare hashed token
    const matches = await this.hasher.compare(
      incomingRefreshToken,
      stored.tokenHash,
    );
    if (!matches) {
      // possible theft -> revoke all for user
      await this.refreshRepo.revokeAllForUser(userId);
      throw new UnauthorizedException('Refresh token invalid');
    }

    const { refreshToken: newRefreshToken, jti: newJti } =
      await this.generateRefresh.execute(userId);

    await this.refreshRepo.revokeByJti(jti, newJti);

    // 5) Issue new access token
    const accessToken = this.tokenGenerator.sign({ id: userId });

    return { accessToken, refreshToken: newRefreshToken };
  }
}
