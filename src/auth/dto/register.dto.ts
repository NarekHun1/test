import { IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ example: 'user123', description: 'Имя пользователя' })
    @IsString()
    @MinLength(3)
    @MaxLength(20)
    @Matches(/^[a-zA-Z0-9_]+$/, {
        message: 'Username может содержать только буквы, цифры и нижнее подчеркивание',
    })
    username!: string; // <- здесь

    @ApiProperty({ example: 'P@ssw0rd', description: 'Пароль пользователя' })
    @IsString()
    @MinLength(6)
    @MaxLength(32)
    password!: string; // <- и здесь
}
