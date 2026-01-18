import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PetDiary } from './pet-diary.entity';
import { PetDiaryService } from './pet-diary.service';
import { PetDiaryController } from './pet-diary.controller';
import { PetModule } from '../pet/pet.module';

/**
 * Registers pet diary providers and controllers.
 */
@Module({
  imports: [TypeOrmModule.forFeature([PetDiary]), PetModule],
  providers: [PetDiaryService],
  controllers: [PetDiaryController],
  exports: [PetDiaryService],
})
export class PetDiaryModule {}

