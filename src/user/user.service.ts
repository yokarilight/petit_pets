import {
  Injectable,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { CreateUserDto } from './dto/createUser.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find();
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async createUser(userData: CreateUserDto): Promise<User> {
    // check if email already exists
    const existingUser = await this.userRepository.findOneBy({ email: userData.email });
    if (existingUser) {
      throw new HttpException('This email has already been registered', HttpStatus.BAD_REQUEST);
    }

    // use bcrypt to hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    // create new user, set default values
    const userDataToSave: Partial<User> = {
      email: userData.email,
      password: hashedPassword,
      provider: userData.provider || 'local',
      role: userData.role || 'user',
      isActive: true,
    };

    // only add the optional fields that are provided
    if (userData.name !== undefined) {
      userDataToSave.name = userData.name;
    }

    if (userData.metadata !== undefined) {
      userDataToSave.metadata = userData.metadata;
    }

    const user = this.userRepository.create(userDataToSave);

    if (!user) {
      throw new HttpException('User creation failed', HttpStatus.BAD_REQUEST);
    }

    return this.userRepository.save(user);
  }

  async delete(id: number): Promise<{ message: string }> {
    const result = await this.userRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
    return { message: `Employee with ID ${id} has been deleted successfully!` };
  }
}
