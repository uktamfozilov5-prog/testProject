import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller';
import { AuthService } from './auth.service';
import { requireJwtSecret } from './jwt-secret';

@Module({
  imports: [JwtModule.registerAsync({
    useFactory: () => ({ secret: requireJwtSecret(), signOptions: { expiresIn: '5m' } }),
  })],
  controllers: [AppController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AppModule {}
