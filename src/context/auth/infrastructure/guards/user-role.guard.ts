import { Reflector } from '@nestjs/core';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { User } from '@/context/user/domain/dtos/user';

import { UserRole } from '@/context/user/domain/dtos/user-role.enum';
import { PERMISSION_KEY, PUBLIC_KEY } from '../decorators';

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const isPublic = this.reflector.get<boolean>(
      PUBLIC_KEY,
      context.getHandler(),
    );

    if (isPublic) return true;

    const requiredRoles: UserRole[] = this.reflector.get(
      PERMISSION_KEY,
      context.getHandler(),
    );

    // Si no se especificaron roles → la ruta sólo necesita autenticación
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user as User;

    if (!user) throw new BadRequestException('User not found');
    if (!user.roles) throw new ForbiddenException('User has no roles');

    const hasRole = user.roles.some((role) => requiredRoles.includes(role));

    if (!hasRole) {
      throw new ForbiddenException(
        `User ${user.firstName} ${user.lastName} lacks required roles: [${requiredRoles}]`,
      );
    }

    return true;
  }
}
