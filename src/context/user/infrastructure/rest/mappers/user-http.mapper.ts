import { User } from '@/context/user/domain/dtos/user';
import { UserResponseDto } from '../dtos/user-response.dto';

export class UserHttpMapper {
  static toResponse(domain: User): UserResponseDto {
    return {
      id: domain.id,
      firstName: domain.firstName,
      lastName: domain.lastName,
      email: domain.email,
      isActive: domain.isActive,
      roles: domain.roles,
    };
  }
}
