import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User } from './user.entity';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class AuthService {
  private get jwtSecret(): string {
    return process.env.JWT_SECRET || 'supersecretjwt';
  }

  private get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN || '1d';
  }

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  signToken(user: User): string {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    // Casts are used to satisfy jsonwebtoken's overloaded type signatures.
    const secret = this.jwtSecret as jwt.Secret;
    const options: jwt.SignOptions = {
      expiresIn: this.jwtExpiresIn as any,
    };
    return jwt.sign(payload, secret, options);
  }

  verifyToken(token: string): JwtPayload {
    try {
      const secret = this.jwtSecret as jwt.Secret;
      return jwt.verify(token, secret) as JwtPayload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
