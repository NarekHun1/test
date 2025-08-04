import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
    compare: jest.fn(),
    hash: jest.fn(),
}));

describe('AuthService', () => {
    let service: AuthService;
    let usersServiceMock: Partial<Record<keyof UsersService, jest.Mock>>;
    let jwtServiceMock: Partial<Record<keyof JwtService, jest.Mock>>;

    const bcryptCompareMock = bcrypt.compare as jest.MockedFunction<typeof bcrypt.compare>;
    const bcryptHashMock = bcrypt.hash as jest.MockedFunction<typeof bcrypt.hash>;

    beforeEach(async () => {
        usersServiceMock = {
            findByUsername: jest.fn(),
            create: jest.fn(),
        };

        jwtServiceMock = {
            sign: jest.fn().mockReturnValue('signed-token'),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: UsersService, useValue: usersServiceMock },
                { provide: JwtService, useValue: jwtServiceMock },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('validateUser', () => {
        it('should return user without password if valid', async () => {
            const user = { id: 1, username: 'user', password: 'hashedpass' };
            usersServiceMock.findByUsername.mockResolvedValue(user);
            bcryptCompareMock.mockResolvedValue(true);

            const result = await service.validateUser('user', 'pass');

            expect(result).toEqual({ id: 1, username: 'user' });
            expect(bcryptCompareMock).toHaveBeenCalledWith('pass', 'hashedpass');
        });

        it('should throw UnauthorizedException if user not found', async () => {
            usersServiceMock.findByUsername.mockResolvedValue(null);

            await expect(service.validateUser('user', 'pass')).rejects.toThrow('Пользователь не найден');
        });

        it('should throw UnauthorizedException if password invalid', async () => {
            const user = { id: 1, username: 'user', password: 'hashedpass' };
            usersServiceMock.findByUsername.mockResolvedValue(user);
            bcryptCompareMock.mockResolvedValue(false);

            await expect(service.validateUser('user', 'wrongpass')).rejects.toThrow('Неверный пароль');
        });
    });

    describe('login', () => {
        it('should return access_token', async () => {
            const user = { id: 1, username: 'user' };

            const result = await service.login(user);

            expect(jwtServiceMock.sign).toHaveBeenCalledWith({ username: 'user', sub: 1 });
            expect(result).toEqual({ access_token: 'signed-token' });
        });
    });

    describe('register', () => {
        it('should hash password and create user', async () => {
            bcryptHashMock.mockResolvedValue('hashedpass');
            usersServiceMock.create.mockResolvedValue({ id: 1, username: 'user', password: 'hashedpass' });

            const result = await service.register('user', 'pass');

            expect(bcryptHashMock).toHaveBeenCalledWith('pass', 10);
            expect(usersServiceMock.create).toHaveBeenCalledWith({ username: 'user', password: 'hashedpass' });
            expect(result).toEqual({ id: 1, username: 'user', password: 'hashedpass' });
        });
    });
});
