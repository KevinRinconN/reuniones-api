import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategy/jwt.strategy';
import { JwtUserValidatorUseCase } from '../application/use-cases/jwt-user-validator.usecase';
import { AuthController } from './rest/controllers/auth.controller';
import { UserModule } from '@/context/user/infrastructure/user.module';
import { LoginUseCase } from '../application/use-cases/login.usecase';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { TOKEN_GENERATOR_PORT } from '../domain/ports/token-generator.port';
import { JwtTokenGeneratorAdapter } from './adapter/jwt-token-generator.adapter';
import { GenerateRefreshTokenUseCase } from '../application/use-cases/generate-refresh-token.usecase';
import { REFRESH_TOKEN_REPOSITORY } from '../domain/ports/refresh-token.repository.port';
import { RefreshTokenRepositoryImpl } from './adapter/persistence/repositories/refresh-token.repository.impl';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenOrmEntity } from './adapter/persistence/entities/refresh-token.orm-entity';
import { RotateRefreshTokenUseCase } from '../application/use-cases/rotate-refresh-token.usecase';
import jwtRefreshConfig from '@/config/jwt-refresh.config';
import { LogoutUseCase } from '../application/use-cases/logout.usecase';

@Module({
  imports: [
    UserModule,
    ConfigModule,

    TypeOrmModule.forFeature([RefreshTokenOrmEntity]),
    ConfigModule.forFeature(jwtRefreshConfig),

    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.get('JWT_SECRET'),
          signOptions: {
            expiresIn: configService.get('JWT_EXPIRES_IN'),
          },
        };
      },
    }),
  ],
  providers: [
    JwtTokenGeneratorAdapter,
    RefreshTokenRepositoryImpl,
    JwtStrategy,
    JwtUserValidatorUseCase,
    GenerateRefreshTokenUseCase,
    RotateRefreshTokenUseCase,
    LoginUseCase,
    LogoutUseCase,
    {
      provide: TOKEN_GENERATOR_PORT,
      useExisting: JwtTokenGeneratorAdapter,
    },
    {
      provide: REFRESH_TOKEN_REPOSITORY,
      useExisting: RefreshTokenRepositoryImpl,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  controllers: [AuthController],
  exports: [JwtStrategy, PassportModule, JwtModule],
})
export class AuthModule {}
