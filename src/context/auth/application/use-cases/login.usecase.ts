import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from '@/context/user/domain/ports/password-hasher.port';
import {
  USER_REPOSITORY,
  type UserRepositoryPort,
} from '@/context/user/domain/ports/repositories/user.repository';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from '../../domain/interfaces/jwt-payload.interface';
import {
  TOKEN_GENERATOR_PORT,
  type TokenGeneratorPort,
} from '../../domain/ports/token-generator.port';
import { GenerateRefreshTokenUseCase } from './generate-refresh-token.usecase';

interface LoginUserDto {
  email: string;
  password: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(TOKEN_GENERATOR_PORT)
    private readonly tokenGenerator: TokenGeneratorPort,
    private readonly generateRefresh: GenerateRefreshTokenUseCase,
  ) {}

  async execute(loginUserDto: LoginUserDto) {
    const { password, email } = loginUserDto;
    const user = await this.userRepository.findByEmail(email);

    if (!user)
      throw new UnauthorizedException('Credentials are not valid (email)');

    if (!(await this.passwordHasher.compare(password, user.password)))
      throw new UnauthorizedException('Credentials are not valid (password)');

    const payload: JwtPayload = { id: user.id };
 
    const { refreshToken } = await this.generateRefresh.execute(user.id);

    return {
      accessToken: this.tokenGenerator.sign(payload),
      refreshToken,
      user,
    };
  }
}
