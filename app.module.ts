// app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';

import { UsersModule } from './src/users/users.module';
import { AuthModule } from './src/auth/auth.module';
import { ArticlesModule } from './src/article/articles.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './src/users/user.entity';
import { Article } from './src/article/article.entity';
import { CacheInterceptor } from '@nestjs/cache-manager';


@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),

        CacheModule.register({
            isGlobal: true,
            ttl: 60, // 60 seconds
        }),

        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get<string>('DB_HOST') || 'localhost',
                port: parseInt(configService.get<string>('DB_PORT') || '5432', 10),
                username: configService.get<string>('DB_USERNAME') || 'postgres',
                password: configService.get<string>('DB_PASSWORD') || '',
                database: configService.get<string>('DB_NAME') || 'postgres',
                entities: [User, Article],
                synchronize: true,
                retryAttempts: 3,
                retryDelay: 3000,
            }),
        }),

        UsersModule,
        AuthModule,
        ArticlesModule,
    ],
    providers: [
        CacheInterceptor,
    ],
    exports: [
        CacheInterceptor,
    ],
})
export class AppModule {}
