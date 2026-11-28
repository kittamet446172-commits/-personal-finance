import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class ResetPasswordController {
  constructor(private readonly usersService: UsersService) {}

  @Post('reset-password')
  resetPassword(
    @Body() body: { email: string; inviteCode: string; newPassword: string },
  ) {
    return this.usersService.resetPassword(body.email, body.inviteCode, body.newPassword);
  }
}
