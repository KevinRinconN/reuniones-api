import {
  USER_REPOSITORY,
  type UserRepositoryPort,
} from '@/context/user/domain/ports/repositories/user.repository';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtUserValidatorUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRespository: UserRepositoryPort,
  ) {}

  async validateUserById(id: string) {
    const user = await this.userRespository.findById(id);

    if (!user) {
      throw new UnauthorizedException('Token not valid');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User is inactive, talk with an admin');
    }

    return user;
  }
}
