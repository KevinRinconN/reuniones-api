import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshTokenRepositoryPort } from '@/context/auth/domain/ports/refresh-token.repository.port';
import { RefreshToken } from '@/context/auth/domain/entities/refresh-token.entity';
import { RefreshTokenOrmEntity } from '../entities/refresh-token.orm-entity';

@Injectable()
export class RefreshTokenRepositoryImpl implements RefreshTokenRepositoryPort {
  constructor(
    @InjectRepository(RefreshTokenOrmEntity)
    private repo: Repository<RefreshTokenOrmEntity>,
  ) {}

  private toDomain(e: RefreshTokenOrmEntity): RefreshToken {
    return new RefreshToken(
      e.id,
      e.jti,
      e.userId,
      e.tokenHash,
      e.expiresAt,
      e.revoked,
      e.replacedByToken ?? undefined,
    );
  }

  async save(token: RefreshToken) {
    const orm = this.repo.create({
      jti: token.jti,
      userId: token.userId,
      tokenHash: token.tokenHash,
      expiresAt: token.expiresAt,
      revoked: token.revoked,
      ...(token.replacedByToken && { replacedByToken: token.replacedByToken }),
    });
    const saved = await this.repo.save(orm);
    return this.toDomain(saved);
  }

  async findByJti(jti: string) {
    const r = await this.repo.findOne({ where: { jti } });
    return r ? this.toDomain(r) : null;
  }

  async revokeByJti(jti: string, replacedBy?: string) {
    await this.repo.update(
      { jti },
      {
        revoked: true,
        ...(replacedBy !== undefined && { replacedByToken: replacedBy }),
      },
    );
  }

  async revokeChain(jti: string) {
    let current = await this.findByJti(jti);

    while (current?.replacedByToken) {
      await this.repo.update({ jti: current.jti }, { revoked: true });

      current = await this.findByJti(current.replacedByToken);
    }

    if (current) {
      await this.repo.update({ jti: current.jti }, { revoked: true });
    }
  }

  async revokeAllForUser(userId: string) {
    await this.repo.update({ userId }, { revoked: true });
  }
}
