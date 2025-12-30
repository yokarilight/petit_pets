import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  Index 
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') // using uuid is more secure and suitable for distributed systems
  id: string;

  @Column({ unique: true })
  @Index() // create index for email to speed up login query
  email: string;

  /**
   * password field:
   * 1. select: false means default query will not fetch password, increase security
   * 2. nullable: true because Google login does not have a password
   */
  @Column({ select: false, nullable: true })
  password?: string;

  @Column({ nullable: true })
  name: string;

  // used to mark the registration source: 'local' | 'google' | 'github'
  @Column({ default: 'local' })
  provider: string;

  // store the unique identifier for third-party login (e.g. Google's sub ID)
  @Column({ unique: true, nullable: true })
  externalId?: string;

  @Column({ default: 'user' })
  role: string;

  /**
   * extensibility: JSONB
   * if you want to store user preferences or temporary information in the future, you don't need to change the table
   */
  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
