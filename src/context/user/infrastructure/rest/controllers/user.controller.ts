import { Body, Controller, Post } from '@nestjs/common';
import { CreateUserDto } from '../dtos/create-user.dto';
import { CreateUserUseCase } from '@/context/user/application/use-cases/create-user.usecase';
import { User } from '@/context/user/domain/dtos/user';
import { UserHttpMapper } from '../mappers/user-http.mapper';

@Controller('user')
export class UserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  @Post('register')
  async create(@Body() createUserDto: CreateUserDto) {
    const user: User = await this.createUserUseCase.execute(createUserDto);
    return UserHttpMapper.toResponse(user);
  }
}
