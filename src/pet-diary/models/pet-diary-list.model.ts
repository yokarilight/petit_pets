import { PetDiary } from '../pet-diary.entity';

/**
 * Represents a paginated list of pet diaries.
 */
export interface PetDiaryListModel {
  readonly items: PetDiary[];
  readonly page: number;
  readonly limit: number;
  readonly total: number;
}

