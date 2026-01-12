export class RefreshToken {
  constructor(
    public id: string | null,
    public jti: string,
    public userId: string,
    public tokenHash: string,
    public expiresAt: Date,
    public revoked = false,
    public replacedByToken?: string,
  ) {}
}
