import { User } from '../../dtos/user';

export const USER_REPOSITORY = Symbol('UserRepositoryPort');

export interface UserRepositoryPort {
  create(user: Partial<User>): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
}
