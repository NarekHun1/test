import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as Joi from 'joi';
import { CacheModule, CacheInterceptor } from '@nestjs/cache-manager';

import { UsersModule } from './src/users/users.module';
import { AuthModule } from './src/auth/auth.module';
import { ArticlesModule } from './src/article/articles.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './src/users/user.entity';
import { Article } from './src/article/article.entity';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
            validationSchema: Joi.object({
                REDIS_HOST: Joi.string().required(),
                REDIS_PORT: Joi.number().default(6379),
                JWT_SECRET: Joi.string().required(),
                DB_HOST: Joi.string().required(),
                DB_PORT: Joi.number().default(5432),
                DB_USERNAME: Joi.string().required(),
                DB_PASSWORD: Joi.string().allow(''),
                DB_NAME: Joi.string().required(),
            }),
        }),

        CacheModule.register({
            isGlobal: true,
            ttl: 60,
            // Здесь можно добавить store: redisStore если используешь Redis, см. ниже
        }),

        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get<string>('DB_HOST'),
                port: configService.get<number>('DB_PORT'),
                username: configService.get<string>('DB_USERNAME'),
                password: configService.get<string>('DB_PASSWORD'),
                database: configService.get<string>('DB_NAME'),
                entities: [User, Article],
                synchronize: true, // в продакшене лучше false и миграции
                retryAttempts: 3,
                retryDelay: 3000,
            }),
        }),

        UsersModule,
        AuthModule,
        ArticlesModule,
    ],
    providers: [CacheInterceptor],
    exports: [CacheInterceptor],
})
export class AppModule {}
