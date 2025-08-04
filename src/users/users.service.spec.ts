import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

type MockRepository<T = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

const createMockRepository = (): MockRepository => ({
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
});

describe('UsersService', () => {
    let service: UsersService;
    let usersRepository: MockRepository;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getRepositoryToken(User),
                    useValue: createMockRepository(),
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        usersRepository = module.get<MockRepository>(getRepositoryToken(User));
    });

    describe('findAll', () => {
        it('should return an array of users', async () => {
            const expectedUsers = [{ id: 1, username: 'test' }];
            usersRepository.find.mockResolvedValue(expectedUsers);

            const users = await service.findAll();
            expect(users).toEqual(expectedUsers);
        });
    });

    describe('findOne', () => {
        it('should return a user if found', async () => {
            const user = { id: 1, username: 'test' };
            usersRepository.findOneBy.mockResolvedValue(user);

            const foundUser = await service.findOne(1);
            expect(foundUser).toEqual(user);
        });

        it('should return null if user not found', async () => {
            usersRepository.findOneBy.mockResolvedValue(null);

            const user = await service.findOne(999);
            expect(user).toBeNull();
        });
    });

    describe('create', () => {
        it('should create and save a user', async () => {
            const userData = { username: 'newuser', password: '123456' };
            const createdUser = { id: 1, ...userData };

            usersRepository.create.mockReturnValue(createdUser);
            usersRepository.save.mockResolvedValue(createdUser);

            const result = await service.create(userData);
            expect(usersRepository.create).toHaveBeenCalledWith(userData);
            expect(usersRepository.save).toHaveBeenCalledWith(createdUser);
            expect(result).toEqual(createdUser);
        });
    });

    describe('update', () => {
        it('should update an existing user', async () => {
            const existingUser = { id: 1, username: 'olduser', password: '123' };
            const updatedUser = { id: 1, username: 'updateduser', password: '123' };

            usersRepository.findOneBy.mockResolvedValue(existingUser);
            usersRepository.save.mockResolvedValue(updatedUser);

            const result = await service.update(1, { username: 'updateduser' });
            expect(result).toEqual(updatedUser);
        });

        it('should throw NotFoundException if user not found', async () => {
            usersRepository.findOneBy.mockResolvedValue(null);

            await expect(service.update(99, { username: 'x' })).rejects.toThrow(NotFoundException);
        });
    });

    describe('remove', () => {
        it('should delete user by ID', async () => {
            await service.remove(1);
            expect(usersRepository.delete).toHaveBeenCalledWith(1);
        });
    });
});
