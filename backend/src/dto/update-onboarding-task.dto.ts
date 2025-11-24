import { PartialType } from '@nestjs/mapped-types';
import { CreateOnboardingTaskDto } from './create-onboarding-task.dto';
import { IsEnum, IsOptional, IsDateString } from 'class-validator';
import { TaskStatus } from '../models/onboarding-task.schema';

export class UpdateOnboardingTaskDto extends PartialType(CreateOnboardingTaskDto) {
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsDateString()
  @IsOptional()
  completedAt?: string;
}
