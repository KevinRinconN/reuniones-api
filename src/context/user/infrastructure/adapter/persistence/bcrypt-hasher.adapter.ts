import { Injectable } from '@nestjs/common';
import { PasswordHasherPort } from '../../../domain/ports/password-hasher.port';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BcryptHasherAdapter implements PasswordHasherPort {
  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compareSync(plain, hashed);
  }
}
