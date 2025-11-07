import { Injectable } from '@nestjs/common';
import envConfig from 'src/config';
import { Role } from 'src/constants/type';
import { PrismaService } from 'src/database/prisma.service';
import { hashPassword } from 'src/utils/crypto';

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}
  async initOwnerAccount() {
    const accountCount = await this.prisma.account.count();
    if (accountCount === 0) {
      const hashedPassword = await hashPassword(
        envConfig.INITIAL_PASSWORD_OWNER,
      );
      await this.prisma.account.create({
        data: {
          name: 'Owner',
          email: envConfig.INITIAL_EMAIL_OWNER,
          password: hashedPassword,
          role: Role.Owner,
        },
      });
    }
  }
  async onModuleInit() {
    await this.initOwnerAccount();
    console.log('Owner account initialized');
  }
}
