import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class OnboardingDocument {
  @Prop({ required: true })
  caseId: string;

  @Prop({ required: true })
  documentName: string;

  @Prop({ required: true })
  fileUrl: string;

  @Prop()
  uploadedBy?: string;
}

export const OnboardingDocumentSchema =
  SchemaFactory.createForClass(OnboardingDocument);
