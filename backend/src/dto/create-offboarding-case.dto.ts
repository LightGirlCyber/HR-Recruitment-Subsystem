import { IsMongoId, IsString, IsOptional } from 'class-validator';

export class CreateOffboardingCaseDto {
  @IsMongoId()
  employeeId: string;

  @IsString()
  offboardingType: string; // "resignation" or "termination"

  @IsOptional()
  @IsString()
  reasonCategory?: string;

  @IsOptional()
  @IsString()
  detailedReason?: string;

  @IsOptional()
  @IsString()
  resignationSubmittedDate?: string;

  @IsOptional()
  @IsString()
  lastWorkingDay?: string;
}
