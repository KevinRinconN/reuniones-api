export const TOKEN_GENERATOR_PORT = 'TOKEN_GENERATOR_PORT';

export interface TokenGeneratorPort {
  sign(
    payload: Record<string, any>,
    options?: { secret?: string; expiresIn?: string | number | undefined },
  ): string;

  verify(token: string, options?: { secret?: string }): any;
}
