import { IsMongoId, IsOptional, IsEnum, IsString } from 'class-validator';

export class CreateOnboardingDocumentDto {
  @IsMongoId()
  @IsOptional()
  candidateId?: string;

  @IsMongoId()
  @IsOptional()
  employeeId?: string;

  @IsEnum(DocumentType)
  documentType: DocumentType;

  @IsString()
  documentName: string;

  @IsString()
  documentUrl: string;
}
