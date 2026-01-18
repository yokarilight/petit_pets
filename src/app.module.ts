import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { PetModule } from './pet/pet.module';
import { PetDiaryModule } from './pet-diary/pet-diary.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.SESSION_POOLER_DATABASE_URL,
      autoLoadEntities: true,
      synchronize: true,
    }),
    UserModule,
    PetModule,
    PetDiaryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
