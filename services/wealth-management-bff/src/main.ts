import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';

/**
 * The main entry point for the Wealth Management BFF service.
 * This function bootstraps the NestJS application.
 */
async function bootstrap() {
  // Create the NestJS application instance using the Express platform
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Define the port from environment variables, with a fallback for local development
  const port = process.env.PORT || 3001;

  // Create a custom logger with the application's context name
  const logger = new Logger('Bootstrap');

  // --- Middleware and Global Configurations ---

  // Enable Cross-Origin Resource Sharing (CORS)
  // In a production environment, the origin should be more specific,
  // e.g., 'https://my-wealth-management-app.com'
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Set a global prefix for all API routes to version and namespace the API
  app.setGlobalPrefix('api/v1');

  // Apply a global validation pipe to automatically validate incoming DTOs
  // This enhances security and data integrity.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Automatically remove non-whitelisted properties
      forbidNonWhitelisted: true, // Throw an error if non-whitelisted properties are present
      transform: true, // Automatically transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Allow for implicit type conversion
      },
    }),
  );

  // Disable the 'x-powered-by' header for security reasons
  app.disable('x-powered-by');

  // --- Application Startup ---

  // Start the application and listen for incoming requests on the specified port
  await app.listen(port);

  // Log a message to the console indicating that the server is running
  logger.log(
    `🚀 Wealth Management BFF is running on: http://localhost:${port}/api/v1`,
  );
  logger.log(`🌱 Environment: ${process.env.NODE_ENV || 'development'}`);
}

// Execute the bootstrap function to start the application
bootstrap().catch((err) => {
  // Log any unhandled errors during the bootstrap process
  const logger = new Logger('Bootstrap');
  logger.error('❌ Error during application bootstrap', err);
  process.exit(1);
});