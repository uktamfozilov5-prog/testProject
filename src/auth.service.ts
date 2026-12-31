import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  issueToken(userId: string): string {
    return this.jwt.sign({ sub: userId });
  }

  readToken(token: string): { sub: string } {
    return this.jwt.verify<{ sub: string }>(token);
  }
}
