import {
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

import { Article } from './article.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { FilterArticlesDto } from './dto/filter-articles.dto';

@Injectable()
export class ArticlesService {
    constructor(
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
        @InjectRepository(Article)
        private articlesRepository: Repository<Article>,
    ) {}

    async findAllFiltered(filterDto: FilterArticlesDto): Promise<{
        data: Article[];
        total: number;
        page: number;
        limit: number;
    }> {
        const { author, publishedFrom, publishedTo, page = 1, limit = 10 } = filterDto;

        const cacheKey = `articles_all_${author || 'any'}_${publishedFrom || 'any'}_${publishedTo || 'any'}_${page}_${limit}`;
        const cached = await this.cacheManager.get<{ data: Article[]; total: number; page: number; limit: number }>(cacheKey);

        if (cached) {
            return cached;
        }

        const query = this.articlesRepository.createQueryBuilder('article');

        if (author) {
            query.andWhere('article.author = :author', { author });
        }

        if (publishedFrom) {
            query.andWhere('article.publishedAt >= :publishedFrom', { publishedFrom });
        }

        if (publishedTo) {
            query.andWhere('article.publishedAt <= :publishedTo', { publishedTo });
        }

        query
            .orderBy('article.publishedAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);

        const [data, total] = await query.getManyAndCount();

        const result = { data, total, page, limit };
        await this.cacheManager.set(cacheKey, result, 60); // кэш 60 секунд

        return result;
    }

    async findOne(id: number): Promise<Article> {
        const article = await this.articlesRepository.findOneBy({ id });
        if (!article) {
            throw new NotFoundException(`Article with ID ${id} not found`);
        }
        return article;
    }

    async create(data: CreateArticleDto): Promise<Article> {
        // НЕ меняем data.publishedAt напрямую, а создаём новый объект с Date
        const articleData: Partial<Article> = {
            ...data,
            publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        };

        const article = this.articlesRepository.create(articleData);
        await this.clearArticlesCache();
        return this.articlesRepository.save(article);
    }

    async update(id: number, data: UpdateArticleDto): Promise<Article> {
        const article = await this.findOne(id);

        const updatedData: Partial<Article> = {
            ...data,
            publishedAt: data.publishedAt ? new Date(data.publishedAt) : article.publishedAt,
        };

        Object.assign(article, updatedData);

        await this.clearArticlesCache();
        return this.articlesRepository.save(article);
    }

    async remove(id: number): Promise<void> {
        await this.articlesRepository.delete(id);
        await this.clearArticlesCache();
    }

    // Кэш-инвалидация по префиксу
    private async clearArticlesCache() {
        const redisStore = this.cacheManager as any;
        if (redisStore.store?.keys) {
            const keys: string[] = await redisStore.store.keys('articles_all*');
            for (const key of keys) {
                await this.cacheManager.del(key);
                console.log(`Deleted cache key: ${key}`);
            }
        }
    }
}
