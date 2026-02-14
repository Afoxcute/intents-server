import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));

    app.enableCors();

    // Swagger Configuration
    const config = new DocumentBuilder()
        .setTitle('LI.FI Intent Order Server')
        .setDescription('API for submitting and managing cross-chain intent orders with solver-based execution')
        .setVersion('1.0')
        .addTag('intents', 'Intent order submission and management')
        .addTag('quotes', 'Solver quote operations')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    const port = process.env.PORT || 3000;
    await app.listen(port);

    console.log(`🚀 LI.FI Intent Order Server running on http://localhost:${port}`);
    console.log(`📚 API Documentation available at http://localhost:${port}/api`);
}

bootstrap();