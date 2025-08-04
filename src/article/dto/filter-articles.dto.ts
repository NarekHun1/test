import { IsOptional, IsString, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterArticlesDto {
    @IsOptional()
    @IsString()
    author?: string;

    @IsOptional()
    @IsDateString()
    publishedFrom?: string;

    @IsOptional()
    @IsDateString()
    publishedTo?: string;

    @IsOptional()
    @Type(() => Number)
    page?: number;

    @IsOptional()
    @Type(() => Number)
    limit?: number;
}
