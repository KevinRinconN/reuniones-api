import { Inject, Injectable } from '@nestjs/common';
import {
  USER_REPOSITORY,
  type UserRepositoryPort,
} from '../../domain/ports/repositories/user.repository';
import { User } from '../../domain/dtos/user';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from '@/context/user/domain/ports/password-hasher.port';
import { UserRole } from '../../domain/dtos/user-role.enum';

interface CreateUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,

    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(createUser: CreateUser): Promise<User> {
    const { password, ...userData } = createUser;
    const hashed = await this.passwordHasher.hash(password);

    const user = await this.userRepository.create({
      ...userData,
      password: hashed,
      roles: [UserRole.USER],
    });

    return user;
  }
}
