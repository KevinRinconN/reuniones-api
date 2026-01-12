import { RefreshToken } from '../entities/refresh-token.entity';

export const REFRESH_TOKEN_REPOSITORY = Symbol('REFRESH_TOKEN_REPOSITORY');

export interface RefreshTokenRepositoryPort {
  save(token: RefreshToken): Promise<RefreshToken>;
  findByJti(jti: string): Promise<RefreshToken | null>;
  revokeByJti(jti: string, replacedBy?: string): Promise<void>;
  revokeChain(jti: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}
