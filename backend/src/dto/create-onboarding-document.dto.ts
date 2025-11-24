// backend/src/dto/create-onboarding-document.dto.ts
import { IsMongoId, IsOptional, IsEnum, IsString } from 'class-validator';
import { DocumentType } from 'src/models/onboarding-document.schema';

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
