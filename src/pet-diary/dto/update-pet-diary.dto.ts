import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

const TITLE_MIN_LENGTH = 1;
const TITLE_MAX_LENGTH = 100;
const MOOD_MAX_LENGTH = 20;
const CONTENT_MIN_LENGTH = 1;

/**
 * Defines the payload for updating a pet diary entry.
 */
export class UpdatePetDiaryDto {
  @IsString()
  @IsOptional()
  @MinLength(TITLE_MIN_LENGTH)
  @MaxLength(TITLE_MAX_LENGTH)
  title?: string;

  @IsString()
  @IsOptional()
  @MinLength(CONTENT_MIN_LENGTH)
  content?: string;

  @IsString()
  @IsOptional()
  @MaxLength(MOOD_MAX_LENGTH)
  mood?: string;

  @IsDateString()
  @IsOptional()
  diaryDate?: string;

  @IsArray()
  @IsOptional()
  @IsUrl({}, { each: true })
  mediaUrls?: string[];

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}

