import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

/**
 * The main entry point for the User Management BFF (Backend-for-Frontend) application.
 * This function initializes and configures the NestJS application instance.
 */
async function bootstrap() {
  // Create a NestJS application instance.
  // We enable the built-in logger for clear, timestamped console output.
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  // Instantiate a logger for the bootstrap process itself.
  const logger = new Logger('Bootstrap');

  // Retrieve the ConfigService to access environment variables.
  // This assumes that the ConfigModule is imported globally in the AppModule.
  const configService = app.get(ConfigService);

  // --- Security Configuration ---
  // Apply Helmet middleware for various security-related HTTP headers.
  app.use(helmet());

  // Enable CORS (Cross-Origin Resource Sharing) to allow requests from the frontend.
  // The allowed origin should be configured via environment variables for different environments.
  const corsOrigin = configService.get<string>('CORS_ORIGIN');
  if (corsOrigin) {
    app.enableCors({
      origin: corsOrigin.split(',').map((origin) => origin.trim()), // Support multiple origins
      credentials: true,
    });
    logger.log(`CORS enabled for origin(s): ${corsOrigin}`);
  } else {
    logger.warn('CORS_ORIGIN environment variable not set. CORS is disabled.');
  }

  // --- API Configuration ---
  // Set a global prefix for all API routes to avoid conflicts and for better organization.
  app.setGlobalPrefix('api');

  // Enable API versioning using the URI scheme (e.g., /api/v1/users).
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // --- Validation ---
  // Apply a global validation pipe to automatically validate incoming request DTOs.
  // - `whitelist`: Strips properties that do not have any decorators.
  // - `forbidNonWhitelisted`: Throws an error if non-whitelisted properties are present.
  // - `transform`: Automatically transforms payloads to be objects typed according to their DTO classes.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // --- API Documentation (Swagger/OpenAPI) ---
  // Configure and set up Swagger for API documentation, available in non-production environments.
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  if (!isProduction) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('User Management BFF API')
      .setDescription(
        'API documentation for the User Management Backend-for-Frontend service. This service handles user authentication, profile management, and application settings.',
      )
      .setVersion('1.0')
      .addBearerAuth() // For JWT-based authentication
      .addTag('Auth', 'User authentication and authorization')
      .addTag('Users', 'User profile and data management')
      .addTag('Settings', 'User-specific application settings')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true, // Persist auth token in Swagger UI
        docExpansion: 'none',
      },
      customSiteTitle: 'User Management BFF API Docs',
    });
    logger.log('Swagger UI is available at /api/docs');
  }

  // --- Graceful Shutdown ---
  // Enable shutdown hooks to ensure the application gracefully shuts down on termination signals (e.g., SIGTERM from Docker/Kubernetes).
  app.enableShutdownHooks();

  // --- Start Application ---
  // Get the port from environment variables, with a default fallback.
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  // Log the application URL for convenience.
  logger.log(`🚀 Application is running on: ${await app.getUrl()}`);
  if (!isProduction) {
    logger.log(`📚 API Documentation available at: ${await app.getUrl()}/api/docs`);
  }
}

// Execute the bootstrap function to start the application.
bootstrap().catch((error) => {
  // Log any unhandled exceptions during the bootstrap process and exit.
  const logger = new Logger('Bootstrap');
  logger.error('Failed to bootstrap the application.', error.stack);
  process.exit(1);
});