export interface PasswordHasherPort {
  hash(password: string): Promise<string>;
  compare(plain: string, hashed: string): Promise<boolean>;
}
export const PASSWORD_HASHER_PORT = Symbol('PASSWORD_HASHER');
