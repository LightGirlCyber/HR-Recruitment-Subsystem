import { IsString, IsMongoId, IsOptional } from 'class-validator';

export class ScheduleExitInterviewDto {
  @IsMongoId()
  interviewerId: string;

  @IsString()
  scheduledDate: string;

  @IsOptional()
  @IsString()
  mode?: string; // "in_person" or "virtual"
}