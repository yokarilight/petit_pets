import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Patch,
  Headers,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PetService } from './pet.service';
import { Pet } from './pet.entity';
import { CreatePetDto } from './dto/createPet.dto';
import { UpdatePetDto } from './dto/updatePet.dto';

@Controller('pets')
export class PetController {
  constructor(private readonly petService: PetService) {}

  /**
   * create a new pet record
   * POST /pets
   * 
   * note: currently get userId from header, in the future, it should be from the authentication system (JWT)
   */
  @Post()
  async createPet(
    @Body() createPetDto: CreatePetDto,
    @Headers('x-user-id') userId: string,
  ): Promise<Pet> {
    if (!userId) {
      throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
    }
    return this.petService.createPet(createPetDto, userId);
  }

  /**
   * get all pets of the user
   * GET /pets
   * 
   * note: currently get userId from header, in the future, it should be from the authentication system (JWT)
   */
  @Get()
  async findAll(@Headers('x-user-id') userId: string): Promise<Pet[]> {
    if (!userId) {
      throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
    }
    return this.petService.getAllPetsByUserId(userId);
  }

  /**
   * get detailed information of a specific pet (need to verify ownership)
   * GET /pets/:id
   * 
   * note: currently get userId from header, in the future, it should be from the authentication system (JWT)
   */
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
  ): Promise<Pet> {
    if (!userId) {
      throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
    }
    return this.petService.getPetById(id, userId);
  }

  /**
   * update pet information (e.g. weight, name, avatar)
   * PATCH /pets/:id
   * 
   * note: currently get userId from header, in the future, it should be from the authentication system (JWT)
   */
  @Patch(':id')
  async updatePet(
    @Param('id') id: string,
    @Body() updatePetDto: UpdatePetDto,
    @Headers('x-user-id') userId: string,
  ): Promise<Pet> {
    if (!userId) {
      throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
    }
    return this.petService.updatePet(id, updatePetDto, userId);
  }

  /**
   * delete pet record (implement soft delete)
   * DELETE /pets/:id
   * 
   * note: currently get userId from header, in the future, it should be from the authentication system (JWT)
   */
  @Delete(':id')
  async deletePet(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
  ): Promise<{ message: string }> {
    if (!userId) {
      throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
    }
    return this.petService.deletePet(id, userId);
  }
}

