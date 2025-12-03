import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * The main entry point for the Algo Trading BFF (Backend-for-Frontend) service.
 * This function bootstraps and configures the NestJS application.
 */
async function bootstrap() {
  // Create the NestJS application instance with a built-in logger.
  const app = await NestFactory.create(AppModule, {
    // Consider using a more robust logger like Pino or Winston in production
    // by passing a custom logger implementation here.
    // logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  // Retrieve the ConfigService to access environment variables safely.
  const configService = app.get(ConfigService);

  // Configuration values from environment variables with sane defaults.
  const port = configService.get<number>('PORT', 3001);
  const globalPrefix = configService.get<string>('GLOBAL_PREFIX', 'api');
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');

  // Enable API versioning using the URI scheme (e.g., /api/v1/...).
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Set a global prefix for all routes to namespace the API.
  app.setGlobalPrefix(globalPrefix);

  // Enable Cross-Origin Resource Sharing (CORS) for frontend communication.
  // For production, the origin should be restricted to the frontend's domain.
  app.enableCors({
    origin: corsOrigin,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Apply a global validation pipe to enforce type safety on all incoming request payloads.
  // This leverages the class-validator and class-transformer libraries.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that do not have any decorators.
      forbidNonWhitelisted: true, // Throw an error if non-whitelisted properties are provided.
      transform: true, // Automatically transform payloads to be objects typed according to their DTO classes.
      transformOptions: {
        enableImplicitConversion: true, // Allow implicit conversion of types (e.g., string to number for path params).
      },
    }),
  );

  // Enable graceful shutdown hooks. This is crucial for containerized environments (e.g., Docker, Kubernetes)
  // to allow the application to finish processing requests before shutting down on SIGTERM signals.
  app.enableShutdownHooks();

  // Start the application and listen for incoming requests on the configured port.
  await app.listen(port);

  // Log essential information upon successful application startup.
  const logger = new Logger('Bootstrap');
  const appUrl = await app.getUrl();
  logger.log(`✅ Application is running in '${nodeEnv}' mode`);
  logger.log(`🚀 Algo Trading BFF is listening at: ${appUrl}`);
  logger.log(`📄 API documentation (Swagger) available at: ${appUrl}/${globalPrefix}/docs`);
}

// Execute the bootstrap function and handle any potential errors during startup.
bootstrap().catch((error) => {
  const logger = new Logger('Bootstrap');
  logger.error('❌ Fatal error during application bootstrap', error);
  process.exit(1);
});