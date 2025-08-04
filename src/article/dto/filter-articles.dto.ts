import { IsOptional, IsString, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterArticlesDto {
    @IsOptional()
    @IsString()
    author?: string;

    @IsOptional()
    @IsDateString()
    publishedFrom?: string; // дата публикации с

    @IsOptional()
    @IsDateString()
    publishedTo?: Date;   // дата публикации по

    @IsOptional()
    @Type(() => Number)
    page?: number;

    @IsOptional()
    @Type(() => Number)
    limit?: number;
}
