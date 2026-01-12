import { Module } from '@nestjs/common';
import { UserOrmEntity } from './adapter/persistence/entities/user.orm-entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateUserUseCase } from '../application/use-cases/create-user.usecase';
import { UserRepositoryImpl } from './adapter/persistence/repositories/user.repository.impl';
import { USER_REPOSITORY } from '@/context/user/domain/ports/repositories/user.repository';
import { UserController } from './rest/controllers/user.controller';
import { PASSWORD_HASHER_PORT } from '../domain/ports/password-hasher.port';
import { BcryptHasherAdapter } from './adapter/persistence/bcrypt-hasher.adapter';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity])],
  controllers: [UserController],
  providers: [
    CreateUserUseCase,
    UserRepositoryImpl,
    BcryptHasherAdapter,
    {
      provide: USER_REPOSITORY,
      useExisting: UserRepositoryImpl,
    },
    {
      provide: PASSWORD_HASHER_PORT,
      useExisting: BcryptHasherAdapter,
    },
  ],
  exports: [
    {
      provide: USER_REPOSITORY,
      useExisting: UserRepositoryImpl,
    },
    {
      provide: PASSWORD_HASHER_PORT,
      useExisting: BcryptHasherAdapter,
    },
  ],
})
export class UserModule {}
