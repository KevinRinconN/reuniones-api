import { SetMetadata } from '@nestjs/common';

export const PUBLIC_KEY = 'is_public';
export function PublicRoute() {
  return SetMetadata(PUBLIC_KEY, true);
}
