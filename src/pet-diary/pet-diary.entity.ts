import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Pet } from '../pet/pet.entity';

/**
 * Represents a pet diary entry stored in the database.
 */
@Entity('pet_diaries')
@Index('idx_pet_diary_pet_id', ['petId'])
@Index('idx_pet_diary_pet_id_diary_date', ['petId', 'diaryDate'])
export class PetDiary {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pet_id' })
  pet: Pet;

  @Column({ name: 'pet_id' })
  petId: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  title?: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  mood?: string;

  @Column({ name: 'diary_date', type: 'date' })
  diaryDate: Date;

  @Column({ name: 'media_urls', type: 'jsonb', nullable: true })
  mediaUrls?: string[];

  @Column({ name: 'is_public', default: false })
  isPublic: boolean;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

