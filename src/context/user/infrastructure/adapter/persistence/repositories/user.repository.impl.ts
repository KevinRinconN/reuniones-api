import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserOrmEntity } from '../entities/user.orm-entity';
import { UserRepositoryPort } from '@/context/user/domain/ports/repositories/user.repository';
import { User } from '@/context/user/domain/dtos/user';
import { UserMapper } from '../mappers/user.mapper';

@Injectable()
export class UserRepositoryImpl implements UserRepositoryPort {
  constructor(
    @InjectRepository(UserOrmEntity) private repo: Repository<UserOrmEntity>,
  ) {}

  async create(user: User) {
    try {
      const ormEntity = UserMapper.toOrmEntity(user);
      const saved = await this.repo.save(ormEntity);
      return UserMapper.toDomain(saved);
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async findById(id: string): Promise<User | null> {
    const ormEntity = await this.repo.findOneBy({ id });

    if (!ormEntity) return null;

    return UserMapper.toDomain(ormEntity);
  }

  async findByEmail(email: string): Promise<User | null> {
    const ormEntity = await this.repo.findOneBy({ email });

    if (!ormEntity) return null;

    return UserMapper.toDomain(ormEntity);
  }

  private handleDBErrors(error: any): never {
    if (error.code === '23505') throw new BadRequestException(error.detail);

    throw new InternalServerErrorException('Please check server logs');
  }
}
