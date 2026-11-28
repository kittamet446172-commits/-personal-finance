import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { ResetPasswordController } from './reset-password.controller';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [UsersController, ResetPasswordController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
