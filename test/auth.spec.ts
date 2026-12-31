import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth.service';
import { AppController } from '../src/app.controller';
import { requireJwtSecret } from '../src/jwt-secret';

describe('CI JWT secret integration', () => {
  let moduleRef: TestingModule;
  let service: AuthService;

  beforeAll(async () => {
    // CI must inject the secret; no fallback or hardcoded value is allowed.
    requireJwtSecret();
    moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    service = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await moduleRef?.close();
  });

  it('reads JWT_SECRET from the environment and verifies a signed token', () => {
    const token = service.issueToken('demo-user');
    expect(service.readToken(token).sub).toBe('demo-user');
    const verifier = new JwtService({ secret: requireJwtSecret() });
    expect(verifier.verify<{ sub: string }>(token).sub).toBe('demo-user');
  });

  it('rejects a token signed using a different, temporary test key', () => {
    let otherSecret = randomBytes(32).toString('hex');
    if (otherSecret === process.env.JWT_SECRET) otherSecret += '-different';
    const otherJwt = new JwtService({ secret: otherSecret });
    const wrongToken = otherJwt.sign({ sub: 'demo-user' });
    expect(() => service.readToken(wrongToken)).toThrow();
  });

  it('returns the health status', () => {
    expect(moduleRef.get(AppController).health()).toEqual({ status: 'ok' });
  });
});
