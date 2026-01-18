import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Max, Min } from 'class-validator';

const MIN_PAGE = 1;
const MIN_LIMIT = 1;
const MAX_LIMIT = 100;

/**
 * Defines query parameters for searching pet diaries.
 */
export class PetDiaryQueryDto {
  @IsInt()
  @Min(MIN_PAGE)
  @Type(() => Number)
  @IsOptional()
  page?: number;

  @IsInt()
  @Min(MIN_LIMIT)
  @Max(MAX_LIMIT)
  @Type(() => Number)
  @IsOptional()
  limit?: number;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;
}

