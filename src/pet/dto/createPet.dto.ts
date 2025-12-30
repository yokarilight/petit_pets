import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
  IsNumber,
  IsDateString,
} from 'class-validator';
import { PetSpecies, PetGender } from '../pet.entity';

export class CreatePetDto {
  @IsString()
  @IsNotEmpty({ message: 'Pet name cannot be empty' })
  @MinLength(1, { message: 'Pet name must be at least 1 character' })
  @MaxLength(50, { message: 'Pet name cannot exceed 50 characters' })
  name: string;

  @IsEnum(PetSpecies, { message: 'species must be CAT, DOG, BIRD or OTHER' })
  @IsNotEmpty({ message: 'Pet species cannot be empty' })
  species: PetSpecies;

  @IsEnum(PetGender, { message: 'gender must be MALE, FEMALE or UNKNOWN' })
  @IsOptional()
  gender?: PetGender;

  @IsNumber({}, { message: 'Weight must be a number' })
  @IsOptional()
  weight?: number;

  @IsDateString({}, { message: 'Birthday format is incorrect, please use YYYY-MM-DD format' })
  @IsOptional()
  birthday?: string;

  @IsString()
  @IsOptional()
  avatar?: string;
}

