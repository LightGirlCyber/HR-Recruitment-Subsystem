import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RecruitmentModule } from './recruitment.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://127.0.0.1:27017/hr_recruitment_system'),
    RecruitmentModule, 
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}