import {Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, UseInterceptors} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { Article } from './article.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import {FilterArticlesDto} from "./dto/filter-articles.dto";
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {CacheKey, CacheTTL, CacheInterceptor} from "@nestjs/cache-manager";


@Controller('articles')
@UseInterceptors(CacheInterceptor)
export class ArticlesController {
    constructor(private readonly articlesService: ArticlesService) {}

    @Get()
    @CacheKey('articles_all')
    @CacheTTL(120)
    findAll(@Query() filterDto: FilterArticlesDto) {
        return this.articlesService.findAllFiltered(filterDto);
    }


    @Get(':id')
    findOne(@Param('id') id: string): Promise<Article> {
        return this.articlesService.findOne(+id);
    }

    @Post( )
    @UseGuards(JwtAuthGuard)
    create(@Body() createArticleDto: CreateArticleDto): Promise<Article> {
        return this.articlesService.create(createArticleDto);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updateArticleDto: UpdateArticleDto,
    ): Promise<Article> {
        return this.articlesService.update(+id, updateArticleDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string): Promise<void> {
        return this.articlesService.remove(+id);
    }
}
