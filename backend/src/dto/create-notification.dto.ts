import { IsEnum, IsMongoId, IsString, IsOptional } from 'class-validator';

export class CreateNotificationDto {
  @IsMongoId()
  recipientId: string;

  @IsEnum(['Candidate', 'Employee'])
  recipientModel: 'Candidate' | 'Employee';

  @IsString()
  notificationMessageTitle: string;

  @IsString()
  notificationBody: string;

  @IsMongoId()
  @IsOptional()
  sentBy?: string;
}