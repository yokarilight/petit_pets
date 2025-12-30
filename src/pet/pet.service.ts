import {
  Injectable,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pet, PetGender } from './pet.entity';
import { CreatePetDto } from './dto/createPet.dto';
import { UpdatePetDto } from './dto/updatePet.dto';

@Injectable()
export class PetService {
  constructor(
    @InjectRepository(Pet)
    private petRepository: Repository<Pet>,
  ) {}

  /**
   * create a new pet record
   * @param createPetDto pet data
   * @param userId user ID (from authentication system)
   */
  async createPet(createPetDto: CreatePetDto, userId: string): Promise<Pet> {
    const petData: Partial<Pet> = {
      name: createPetDto.name,
      species: createPetDto.species,
      gender: createPetDto.gender || PetGender.UNKNOWN,
      userId,
    };

    // handle optional fields
    if (createPetDto.weight) {
      petData.weight = createPetDto.weight;
    }

    if (createPetDto.birthday) {
      petData.birthday = new Date(createPetDto.birthday);
    }

    if (createPetDto.avatar) {
      petData.avatar = createPetDto.avatar;
    }

    const pet = this.petRepository.create(petData);
    return this.petRepository.save(pet);
  }

  /**
   * get all pets of the user
   * @param userId user ID
   */
  async getAllPetsByUserId(userId: string): Promise<Pet[]> {
    return this.petRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * get detailed information of a specific pet (need to verify ownership)
   * @param id pet ID
   * @param userId user ID (for ownership verification)
   */
  async getPetById(id: string, userId: string): Promise<Pet> {
    const pet = await this.petRepository.findOne({
      where: { id, userId },
    });

    if (!pet) {
      throw new NotFoundException(`Pet with ID ${id} not found, or you don't have permission to access this pet`);
    }

    return pet;
  }

  /**
    * update pet information (e.g. weight, name, avatar)
   * @param id pet ID
   * @param updatePetDto updated data
   * @param userId user ID (for ownership verification)
   */
  async updatePet(id: string, updatePetDto: UpdatePetDto, userId: string): Promise<Pet> {
    // check if the pet exists and belongs to the user
    const pet = await this.petRepository.findOne({
      where: { id, userId },
    });

    if (!pet) {
      throw new NotFoundException(`Pet with ID ${id} not found, or you don't have permission to update this pet`);
    }

    // update fields
    if (updatePetDto.name) {
      pet.name = updatePetDto.name;
    }

    if (updatePetDto.species) {
      pet.species = updatePetDto.species;
    }

    if (updatePetDto.gender) {
      pet.gender = updatePetDto.gender;
    }

    if (updatePetDto.weight) {
      pet.weight = updatePetDto.weight;
    }

    if (updatePetDto.birthday) {
      pet.birthday = new Date(updatePetDto.birthday);
    }

    if (updatePetDto.avatar) {
      pet.avatar = updatePetDto.avatar;
    }

    return this.petRepository.save(pet);
  }

  /**
   * delete pet record (implement soft delete)
   * @param id pet ID
   * @param userId user ID (for ownership verification)
   */
  async deletePet(id: string, userId: string): Promise<{ message: string }> {
    // check if the pet exists and belongs to the user
    const pet = await this.petRepository.findOne({
      where: { id, userId },
    });

    if (!pet) {
      throw new NotFoundException(`Pet with ID ${id} not found, or you don't have permission to delete this pet`);
    }

    // execute soft delete
    await this.petRepository.softDelete(id);

    return { message: `Pet ${pet.name} has been successfully deleted` };
  }
}

