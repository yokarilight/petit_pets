import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PetDiaryService } from './pet-diary.service';
import { CreatePetDiaryDto } from './dto/create-pet-diary.dto';
import { UpdatePetDiaryDto } from './dto/update-pet-diary.dto';
import { PetDiaryQueryDto } from './dto/pet-diary-query.dto';
import { PetDiary } from './pet-diary.entity';
import { PetDiaryListModel } from './models/pet-diary-list.model';
import { PetDiaryMessageModel } from './models/pet-diary-message.model';

/**
 * Handles HTTP requests for pet diary resources.
 */
@Controller()
export class PetDiaryController {
  constructor(private readonly petDiaryService: PetDiaryService) {}

  /**
   * Returns a paginated list of diary entries for a pet.
   */
  @Get('pets/:petId/diaries')
  public async getPetDiaries(
    @Param('petId') petId: string,
    @Headers('x-user-id') userId: string,
    @Query() query: PetDiaryQueryDto,
  ): Promise<PetDiaryListModel> {
    const verifiedUserId: string = this.getUserIdOrThrow(userId);
    return this.petDiaryService.getPetDiaries({ petId, userId: verifiedUserId, query });
  }

  /**
   * Returns a single diary entry by its identifier.
   */
  @Get('diaries/:id')
  public async getPetDiary(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
  ): Promise<PetDiary> {
    const verifiedUserId: string = this.getUserIdOrThrow(userId);
    return this.petDiaryService.getPetDiaryById({ id, userId: verifiedUserId });
  }

  /**
   * Creates a diary entry for a pet.
   */
  @Post('pets/:petId/diaries')
  public async createPetDiary(
    @Param('petId') petId: string,
    @Body() createPetDiaryDto: CreatePetDiaryDto,
    @Headers('x-user-id') userId: string,
  ): Promise<PetDiary> {
    const verifiedUserId: string = this.getUserIdOrThrow(userId);
    return this.petDiaryService.createPetDiary({
      petId,
      userId: verifiedUserId,
      createPetDiaryDto,
    });
  }

  /**
   * Updates a diary entry by its identifier.
   */
  @Patch('diaries/:id')
  public async updatePetDiary(
    @Param('id') id: string,
    @Body() updatePetDiaryDto: UpdatePetDiaryDto,
    @Headers('x-user-id') userId: string,
  ): Promise<PetDiary> {
    const verifiedUserId: string = this.getUserIdOrThrow(userId);
    return this.petDiaryService.updatePetDiary({
      id,
      userId: verifiedUserId,
      updatePetDiaryDto,
    });
  }

  /**
   * Soft deletes a diary entry by its identifier.
   */
  @Delete('diaries/:id')
  public async deletePetDiary(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
  ): Promise<PetDiaryMessageModel> {
    const verifiedUserId: string = this.getUserIdOrThrow(userId);
    return this.petDiaryService.deletePetDiary({ id, userId: verifiedUserId });
  }

  /**
   * Smoke test endpoint for admin checks.
   */
  @Get('diaries/admin/test')
  public async getAdminTest(): Promise<PetDiaryMessageModel> {
    return { message: 'pet diary controller is healthy' };
  }

  private getUserIdOrThrow(userId: string | undefined): string {
    if (!userId) {
      throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
    }
    return userId;
  }
}

