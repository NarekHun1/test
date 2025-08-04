import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ValidationPipe } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    const cacheInterceptor = app.get(CacheInterceptor);
    app.useGlobalInterceptors(cacheInterceptor);

    await app.listen(3000);
    console.log('🚀 App is running on http://localhost:3000');
}
bootstrap();
