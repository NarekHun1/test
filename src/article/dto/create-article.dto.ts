import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';

export class CreateArticleDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsDateString()
    @IsOptional()
    publishedAt?: string;

    @IsString()
    @IsNotEmpty()
    author: string;
}
