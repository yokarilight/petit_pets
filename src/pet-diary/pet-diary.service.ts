import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOperator, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { PetDiary } from './pet-diary.entity';
import { CreatePetDiaryDto } from './dto/create-pet-diary.dto';
import { UpdatePetDiaryDto } from './dto/update-pet-diary.dto';
import { PetDiaryQueryDto } from './dto/pet-diary-query.dto';
import { PetDiaryListModel } from './models/pet-diary-list.model';
import { PetDiaryMessageModel } from './models/pet-diary-message.model';
import { PetService } from '../pet/pet.service';

const DEFAULT_PAGE: number = 1;
const DEFAULT_LIMIT: number = 20;
const MAX_LIMIT: number = 100;

type CreatePetDiaryInput = {
  readonly petId: string;
  readonly userId: string;
  readonly createPetDiaryDto: CreatePetDiaryDto;
};

type GetPetDiariesInput = {
  readonly petId: string;
  readonly userId: string;
  readonly query: PetDiaryQueryDto;
};

type GetPetDiaryByIdInput = {
  readonly id: string;
  readonly userId: string;
};

type UpdatePetDiaryInput = {
  readonly id: string;
  readonly userId: string;
  readonly updatePetDiaryDto: UpdatePetDiaryDto;
};

type DeletePetDiaryInput = {
  readonly id: string;
  readonly userId: string;
};

type PaginationOptions = {
  readonly page: number;
  readonly limit: number;
  readonly skip: number;
};

/**
 * Provides business logic for pet diary operations.
 */
@Injectable()
export class PetDiaryService {
  constructor(
    @InjectRepository(PetDiary)
    private readonly petDiaryRepository: Repository<PetDiary>,
    private readonly petService: PetService,
  ) {}

  /**
   * Creates a new pet diary entry.
   */
  async createPetDiary(input: CreatePetDiaryInput): Promise<PetDiary> {
    await this.petService.getPetById(input.petId, input.userId);
    const petDiary: PetDiary = this.petDiaryRepository.create({
      petId: input.petId,
      title: input.createPetDiaryDto.title,
      content: input.createPetDiaryDto.content,
      mood: input.createPetDiaryDto.mood,
      diaryDate: new Date(input.createPetDiaryDto.diaryDate),
      mediaUrls: input.createPetDiaryDto.mediaUrls,
      isPublic: input.createPetDiaryDto.isPublic ?? false,
      metadata: input.createPetDiaryDto.metadata,
    });
    return this.petDiaryRepository.save(petDiary);
  }

  /**
   * Returns a paginated list of diaries for a pet.
   */
  async getPetDiaries(input: GetPetDiariesInput): Promise<PetDiaryListModel> {
    await this.petService.getPetById(input.petId, input.userId);
    const pagination: PaginationOptions = this.getPagination(input.query);
    const diaryDateFilter: FindOperator<Date> | undefined = this.getDiaryDateFilter(input.query);
    const where: FindOptionsWhere<PetDiary> = { petId: input.petId };
    if (diaryDateFilter) {
      where.diaryDate = diaryDateFilter;
    }
    const [items, total]: [PetDiary[], number] = await this.petDiaryRepository.findAndCount({
      where,
      order: { diaryDate: 'DESC', createdAt: 'DESC' },
      skip: pagination.skip,
      take: pagination.limit,
    });
    return {
      items,
      total,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  /**
   * Returns a single diary entry by its identifier.
   */
  async getPetDiaryById(input: GetPetDiaryByIdInput): Promise<PetDiary> {
    const petDiary: PetDiary | null = await this.petDiaryRepository.findOne({
      where: { id: input.id },
    });
    if (!petDiary) {
      throw new NotFoundException(`Pet diary with ID ${input.id} not found`);
    }
    await this.petService.getPetById(petDiary.petId, input.userId);
    return petDiary;
  }

  /**
   * Updates an existing diary entry.
   */
  async updatePetDiary(input: UpdatePetDiaryInput): Promise<PetDiary> {
    const petDiary: PetDiary | null = await this.petDiaryRepository.findOne({
      where: { id: input.id },
    });
    if (!petDiary) {
      throw new NotFoundException(`Pet diary with ID ${input.id} not found`);
    }
    await this.petService.getPetById(petDiary.petId, input.userId);
    if (input.updatePetDiaryDto.title) {
      petDiary.title = input.updatePetDiaryDto.title;
    }
    if (input.updatePetDiaryDto.content) {
      petDiary.content = input.updatePetDiaryDto.content;
    }
    if (input.updatePetDiaryDto.mood) {
      petDiary.mood = input.updatePetDiaryDto.mood;
    }
    if (input.updatePetDiaryDto.diaryDate) {
      petDiary.diaryDate = new Date(input.updatePetDiaryDto.diaryDate);
    }
    if (input.updatePetDiaryDto.mediaUrls) {
      petDiary.mediaUrls = input.updatePetDiaryDto.mediaUrls;
    }
    if (input.updatePetDiaryDto.isPublic) {
      petDiary.isPublic = input.updatePetDiaryDto.isPublic;
    }
    if (input.updatePetDiaryDto.metadata) {
      petDiary.metadata = input.updatePetDiaryDto.metadata;
    }
    return this.petDiaryRepository.save(petDiary);
  }

  /**
   * Soft deletes a diary entry.
   */
  async deletePetDiary(input: DeletePetDiaryInput): Promise<PetDiaryMessageModel> {
    const petDiary: PetDiary | null = await this.petDiaryRepository.findOne({
      where: { id: input.id },
    });
    if (!petDiary) {
      throw new NotFoundException(`Pet diary with ID ${input.id} not found`);
    }
    await this.petService.getPetById(petDiary.petId, input.userId);
    await this.petDiaryRepository.softDelete(input.id);
    return { message: `Pet diary ${input.id} has been successfully deleted` };
  }

  private getPagination(query: PetDiaryQueryDto): PaginationOptions {
    const page: number = query.page ?? DEFAULT_PAGE;
    const limit: number = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    return { page, limit, skip: (page - DEFAULT_PAGE) * limit };
  }

  private getDiaryDateFilter(query: PetDiaryQueryDto): FindOperator<Date> | undefined {
    const startDate: Date | undefined = this.parseDate(query.startDate, 'startDate');
    const endDate: Date | undefined = this.parseDate(query.endDate, 'endDate');
    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestException('startDate cannot be later than endDate');
    }
    if (startDate && endDate) {
      return Between(startDate, endDate);
    }
    if (startDate) {
      return MoreThanOrEqual(startDate);
    }
    if (endDate) {
      return LessThanOrEqual(endDate);
    }
    return undefined;
  }

  private parseDate(value: string | undefined, fieldName: string): Date | undefined {
    if (!value) {
      return undefined;
    }
    const parsedDate: Date = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new BadRequestException(`${fieldName} is invalid`);
    }
    return parsedDate;
  }
}

