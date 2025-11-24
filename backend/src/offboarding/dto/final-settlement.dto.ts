import { IsOptional, IsString, IsInt } from 'class-validator';

export class FinalSettlementDto {
  @IsOptional()
  @IsInt()
  approvedAmount?: number;

  @IsOptional()
  @IsString()
  approvedBy?: string;
}