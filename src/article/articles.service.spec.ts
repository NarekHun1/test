import { Test, TestingModule } from '@nestjs/testing';
import { ArticlesService } from './articles.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Article } from './article.entity';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Cache } from 'cache-manager';
import { NotFoundException } from '@nestjs/common';

const createMockArticle = (overrides: Partial<Article> = {}): Article => ({
    id: 1,
    title: 'Test Title',
    description: 'Test Description',
    author: 'John Doe',
    publishedAt: new Date('2025-08-01T12:00:00Z'),
    ...overrides,
});

describe('ArticlesService', () => {
    let service: ArticlesService;
    let repo: jest.Mocked<Repository<Article>>;
    let cache: jest.Mocked<Cache>;

    const cacheMock = {
        get: jest.fn(),
        set: jest.fn(),
        del: jest.fn(),
        store: {
            keys: jest.fn(),
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ArticlesService,
                {
                    provide: getRepositoryToken(Article),
                    useValue: {
                        create: jest.fn(),
                        save: jest.fn(),
                        findOneBy: jest.fn(),
                        delete: jest.fn(),
                    },
                },
                {
                    provide: CACHE_MANAGER,
                    useValue: cacheMock,
                },
            ],
        }).compile();

        service = module.get<ArticlesService>(ArticlesService);
        repo = module.get(getRepositoryToken(Article));
        cache = module.get(CACHE_MANAGER);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create, save article and clear cache', async () => {
            const dto: CreateArticleDto = {
                title: 'Test Title',
                description: 'Test Description',
                author: 'John Doe',
                publishedAt: '2025-08-01T12:00:00Z',
            };

            const expectedArticle = createMockArticle();

            repo.create.mockReturnValue(expectedArticle);
            repo.save.mockResolvedValue(expectedArticle);
            // Задаём возврат keys для очистки кэша
            (cache.store.keys as jest.Mock).mockResolvedValue(['articles_all_test']);

            const result = await service.create(dto);

            expect(repo.create).toHaveBeenCalledWith({
                ...dto,
                publishedAt: new Date(dto.publishedAt),
            });
            expect(repo.save).toHaveBeenCalledWith(expectedArticle);
            expect(cache.store.keys).toHaveBeenCalledWith('articles_all*');
            expect(cache.del).toHaveBeenCalledWith('articles_all_test');
            expect(result).toEqual(expectedArticle);
        });
    });

    describe('update', () => {
        it('should update article and clear cache', async () => {
            const id = 1;
            const dto: UpdateArticleDto = {
                title: 'Updated Title',
                description: 'Updated Description',
                author: 'Jane Doe',
                publishedAt: '2025-09-01T12:00:00Z',
            };

            const existingArticle = createMockArticle();

            repo.findOneBy.mockResolvedValue(existingArticle);
            repo.save.mockResolvedValue({ ...existingArticle, ...dto, publishedAt: new Date(dto.publishedAt) });
            (cache.store.keys as jest.Mock).mockResolvedValue(['articles_all_test']);

            const result = await service.update(id, dto);

            expect(repo.findOneBy).toHaveBeenCalledWith({ id });
            expect(repo.save).toHaveBeenCalled();
            expect(cache.store.keys).toHaveBeenCalledWith('articles_all*');
            expect(cache.del).toHaveBeenCalledWith('articles_all_test');
            expect(result.title).toEqual(dto.title);
            expect(result.publishedAt).toEqual(new Date(dto.publishedAt));
        });

        it('should throw NotFoundException if article not found', async () => {
            repo.findOneBy.mockResolvedValue(null);

            await expect(service.update(1, {} as any)).rejects.toThrow(NotFoundException);
        });
    });

    describe('remove', () => {
        it('should delete article and clear cache', async () => {
            repo.delete.mockResolvedValue(undefined);
            (cache.store.keys as jest.Mock).mockResolvedValue(['articles_all_test']);

            await service.remove(1);

            expect(repo.delete).toHaveBeenCalledWith(1);
            expect(cache.store.keys).toHaveBeenCalledWith('articles_all*');
            expect(cache.del).toHaveBeenCalledWith('articles_all_test');
        });
    });
});
