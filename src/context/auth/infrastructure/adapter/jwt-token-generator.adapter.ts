import { Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { TokenGeneratorPort } from '../../domain/ports/token-generator.port';

@Injectable()
export class JwtTokenGeneratorAdapter implements TokenGeneratorPort {
  constructor(private readonly jwt: JwtService) {}

  sign(
    payload: Record<string, any>,
    options?: { secret?: string; expiresIn?: string | number },
  ): string {
    const jwtOptions: any = {};

    if (options?.secret) jwtOptions.secret = options.secret;
    if (options?.expiresIn) jwtOptions.expiresIn = options.expiresIn;

    return this.jwt.sign(payload, jwtOptions);
  }

  verify(token: string, options?: { secret?: string }): any {
    return this.jwt.verify(token, {
      secret: options?.secret,
    });
  }
}
