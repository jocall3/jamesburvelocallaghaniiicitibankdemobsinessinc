import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppAppModule);
  const logger = new Logger('PaymentsBFF');

  const port = process.env.PORT || 3000;

  await app.listen(port, () => {
    logger.log(`Payments BFF service is running on port ${port}`);
  });
}

bootstrap();