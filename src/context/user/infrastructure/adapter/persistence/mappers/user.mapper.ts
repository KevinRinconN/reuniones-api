import { User } from '@/context/user/domain/dtos/user';
import { UserOrmEntity } from '../entities/user.orm-entity';

export class UserMapper {
  static toOrmEntity(domain: User): UserOrmEntity {
    const orm = new UserOrmEntity();
    orm.id = domain.id;
    orm.firstName = domain.firstName;
    orm.lastName = domain.lastName;
    orm.email = domain.email;
    orm.password = domain.password;
    orm.roles = domain.roles;
    orm.isActive = domain.isActive ?? true;
    return orm;
  }

  static toDomain(orm: UserOrmEntity): User {
    return {
      id: orm.id,
      firstName: orm.firstName,
      lastName: orm.lastName,
      email: orm.email,
      password: orm.password,
      roles: orm.roles,
      isActive: orm.isActive,
    };
  }
}
