import { IsString, IsOptional } from 'class-validator';

export class SubmitExitInterviewDto {
  @IsString()
  responses: string; 
  // you can store JSON string like "[{question:'...',answer:'...'}]"

  @IsOptional()
  @IsString()
  overallFeedback?: string;

  @IsOptional()
  @IsString()
  suggestions?: string;
}