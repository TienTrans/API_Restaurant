import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './database/prisma.module';
import { AccountModule } from './account/account.module';
import { MediaModule } from './media/media.module';

@Module({
  imports: [AuthModule, PrismaModule, AccountModule, MediaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
