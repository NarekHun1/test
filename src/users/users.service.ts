import {
    Injectable,
    NotFoundException,
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) {}

    async findAll(): Promise<User[]> {
        try {
            return await this.usersRepository.find();
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch users');
        }
    }

    async findOne(id: number): Promise<User> {
        try {
            const user = await this.usersRepository.findOneBy({ id });
            if (!user) {
                throw new NotFoundException(`User with ID ${id} not found`);
            }
            return user;
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Failed to fetch user');
        }
    }

    async findByUsername(username: string): Promise<User | null> {
        try {
            return await this.usersRepository.findOne({ where: { username } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch user by username');
        }
    }

    async create(data: Partial<User>): Promise<User> {
        try {
            const user = this.usersRepository.create(data);
            return await this.usersRepository.save(user);
        } catch (error) {
            throw new InternalServerErrorException('Failed to create user');
        }
    }

    async update(id: number, data: Partial<User>): Promise<User> {
        try {
            const user = await this.usersRepository.findOneBy({ id });
            if (!user) {
                throw new NotFoundException(`User with ID ${id} not found`);
            }
            const updated = Object.assign(user, data);
            return await this.usersRepository.save(updated);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Failed to update user');
        }
    }

    async remove(id: number): Promise<void> {
        try {
            const result = await this.usersRepository.delete(id);
            if (result.affected === 0) {
                throw new NotFoundException(`User with ID ${id} not found`);
            }
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Failed to delete user');
        }
    }
}
