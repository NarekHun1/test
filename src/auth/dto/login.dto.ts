import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'user123', description: 'Имя пользователя' })
    @IsString()
    username!: string;

    @ApiProperty({ example: 'P@ssw0rd', description: 'Пароль пользователя' })
    @IsString()
    password!: string;
}
