import { IsString, IsMongoId, IsOptional } from 'class-validator';

export class ClearanceActionDto {
  @IsMongoId()
  performedBy: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
