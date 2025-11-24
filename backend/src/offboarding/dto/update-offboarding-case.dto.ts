import { IsOptional, IsString, IsMongoId } from 'class-validator';

export class UpdateOffboardingCaseDto {
  @IsOptional()
  @IsMongoId()
  employeeId?: string;

  @IsOptional()
  @IsString()
  offboardingType?: string;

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