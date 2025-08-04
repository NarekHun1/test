import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    // Валидация пользователя: проверка username и пароля
    async validateUser(username: string, pass: string) {
        try {
            const user = await this.usersService.findByUsername(username);
            if (!user) {
                throw new UnauthorizedException('Пользователь не найден');
            }

            const passwordValid = await bcrypt.compare(pass, user.password);
            if (!passwordValid) {
                throw new UnauthorizedException('Неверный пароль');
            }

            const { password, ...result } = user;
            return result;
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            throw new InternalServerErrorException('Ошибка при валидации пользователя');
        }
    }

    // Генерация JWT токена после успешной авторизации
    async login(user: any) {
        try {
            const payload = { username: user.username, sub: user.id };
            return {
                access_token: this.jwtService.sign(payload),
            };
        } catch (error) {
            throw new InternalServerErrorException('Ошибка при генерации токена');
        }
    }

    // Регистрация нового пользователя
    async register(username: string, password: string) {
        try {
            const existingUser = await this.usersService.findByUsername(username);
            if (existingUser) {
                throw new ConflictException('Пользователь с таким username уже существует');
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            return await this.usersService.create({ username, password: hashedPassword });
        } catch (error) {
            if (error instanceof ConflictException) throw error;
            throw new InternalServerErrorException('Ошибка при регистрации');
        }
    }
}
