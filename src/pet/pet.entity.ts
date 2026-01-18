import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../user/user.entity';
import { PetDiary } from '../pet-diary/pet-diary.entity';

export enum PetSpecies {
  CAT = 'CAT',
  DOG = 'DOG',
  BIRD = 'BIRD',
  OTHER = 'OTHER',
}

export enum PetGender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  UNKNOWN = 'UNKNOWN',
}

@Entity('pets')
export class Pet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  name: string;

  @Column({
    type: 'enum',
    enum: PetSpecies,
  })
  species: PetSpecies;

  @Column({
    type: 'enum',
    enum: PetGender,
    default: PetGender.UNKNOWN,
  })
  gender: PetGender;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  weight?: number;

  @Column({ type: 'date', nullable: true })
  birthday?: Date;

  @Column({ nullable: true })
  avatar?: string; // avatar URL

  // relate to User, create many-to-one relationship
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  @Index() // create index for user_id to speed up query
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @OneToMany(() => PetDiary, (petDiary) => petDiary.pet)
  petDiaries?: PetDiary[];

  /**
   * soft delete: use DeleteDateColumn
   * when deleting, the record will not be removed from the database, but marked with deletedAt
   */
  @DeleteDateColumn()
  deletedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

