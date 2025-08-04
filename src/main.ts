import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ValidationPipe } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Глобальная валидация с расширенными опциями трансформации
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true, // Позволяет преобразовывать типы, например строку в число
            },
        }),
    );

    // Глобальный кэш-интерцептор
    const cacheInterceptor = app.get(CacheInterceptor);
    app.useGlobalInterceptors(cacheInterceptor);

    // Swagger/OpenAPI конфигурация
    const config = new DocumentBuilder()
        .setTitle('My API')
        .setDescription('Auto-generated Swagger API documentation')
        .setVersion('1.0')
        .addBearerAuth() // Поддержка авторизации через JWT в документации
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    await app.listen(3000);
    console.log('🚀 App is running on http://localhost:3000');
    console.log('📚 Swagger docs available at http://localhost:3000/api/docs');
}

bootstrap();
