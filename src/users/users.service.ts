import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { SignupDto } from './dto/signup.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AuthService } from './auth.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly authService: AuthService,
  ) {}

  async signup(data: SignupDto): Promise<{ user: User; token: string }> {
    const existing = await this.usersRepository.findOne({
      where: { email: data.email },
    });
    if (existing) {
      throw new Error('User with this email already exists');
    }

    const passwordHash = await this.authService.hashPassword(data.password);

    const user = this.usersRepository.create({
      email: data.email,
      passwordHash,
      displayName: data.displayName,
    });

    const saved = await this.usersRepository.save(user);
    const token = this.authService.signToken(saved);

    return { user: saved, token };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) {
      return null;
    }
    const valid = await this.authService.verifyPassword(
      password,
      user.passwordHash,
    );
    if (!valid) {
      return null;
    }
    return user;
  }

  async getById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(
    id: string,
    data: UpdateProfileDto,
  ): Promise<User> {
    const user = await this.getById(id);
    if (data.displayName !== undefined) {
      user.displayName = data.displayName;
    }
    if (data.bio !== undefined) {
      user.bio = data.bio;
    }
    if (data.profileImageUrl !== undefined) {
      user.profileImageUrl = data.profileImageUrl;
    }
    return this.usersRepository.save(user);
  }
}
