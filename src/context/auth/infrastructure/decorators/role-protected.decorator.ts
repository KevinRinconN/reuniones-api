import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { UserRole } from '@/context/user/domain/dtos/user-role.enum';
import { UserRoleGuard } from '../guards/user-role.guard';

export const PERMISSION_KEY = 'required_permissions';

const RoleProtected = (...args: UserRole[]) => {
  return SetMetadata(PERMISSION_KEY, args);
};

export function RequirePermission(...roles: UserRole[]) {
  return applyDecorators(RoleProtected(...roles), UseGuards(UserRoleGuard));
}
