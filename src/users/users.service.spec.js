"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const users_service_1 = require("./users.service");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("./user.entity");
const common_1 = require("@nestjs/common");
const createMockRepository = () => ({
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
});
describe('UsersService', () => {
    let service;
    let usersRepository;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                users_service_1.UsersService,
                {
                    provide: (0, typeorm_1.getRepositoryToken)(user_entity_1.User),
                    useValue: createMockRepository(),
                },
            ],
        }).compile();
        service = module.get(users_service_1.UsersService);
        usersRepository = module.get((0, typeorm_1.getRepositoryToken)(user_entity_1.User));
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
            await expect(service.update(99, { username: 'x' })).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('remove', () => {
        it('should delete user by ID', async () => {
            await service.remove(1);
            expect(usersRepository.delete).toHaveBeenCalledWith(1);
        });
    });
});
