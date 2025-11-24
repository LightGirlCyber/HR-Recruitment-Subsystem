import { IsString, IsOptional } from 'class-validator';

export class ApprovalDto {
  @IsString()
  status: string; // "approved" or "rejected"

  @IsOptional()
  @IsString()
  comment?: string;
}