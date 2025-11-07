import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import envConfig from './config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Cấu hình serve static files từ thư mục uploads
  // Sử dụng process.cwd() để đảm bảo đường dẫn đúng từ root của project
  app.useStaticAssets(
    join(process.cwd(), envConfig.UPLOAD_FOLDER || 'uploads'),
    {
      prefix: '/static/',
    },
  );

  await app.listen(envConfig.PORT ?? 4000);
  console.log(`Server is running on port ${envConfig.PORT}`);
}
void bootstrap();
