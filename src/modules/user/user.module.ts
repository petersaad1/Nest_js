import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserMongoModule } from 'src/shared/modules/user-mongo.module';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

type JwtConfig = {
  accessSecret?: string;
};

@Module({
  imports: [
    UserMongoModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<JwtConfig>('jwt')?.accessSecret,
        signOptions: { expiresIn: '1d' },
      }),
    }),
  ],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
