import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthService } from './auth.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller()
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Post('auth/signup')
  async signup(@Body() body: SignupDto) {
    try {
      const { user, token } = await this.usersService.signup(body);
      return {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          bio: user.bio,
          profileImageUrl: user.profileImageUrl,
        },
        token,
      };
    } catch (err: any) {
      throw new BadRequestException(err.message || 'Signup failed');
    }
  }

  @Post('auth/login')
  async login(@Body() body: LoginDto) {
    const user = await this.usersService.validateUser(
      body.email,
      body.password,
    );
    if (!user) {
      throw new BadRequestException('Invalid credentials');
    }
    const token = this.authService.signToken(user);
    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        bio: user.bio,
        profileImageUrl: user.profileImageUrl,
      },
      token,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('users/me')
  async getMe(@Req() req: any) {
    const userId = req.user.sub as string;
    const user = await this.usersService.getById(userId);
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      bio: user.bio,
      profileImageUrl: user.profileImageUrl,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Put('users/me')
  async updateMe(@Req() req: any, @Body() body: UpdateProfileDto) {
    const userId = req.user.sub as string;
    const user = await this.usersService.updateProfile(userId, body);
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      bio: user.bio,
      profileImageUrl: user.profileImageUrl,
    };
  }

  @Get('users/:id')
  async getUserById(@Param('id') id: string) {
    const user = await this.usersService.getById(id);
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      bio: user.bio,
      profileImageUrl: user.profileImageUrl,
    };
  }
}
