import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OnboardingCaseDocument = HydratedDocument<OnboardingCase>;

@Schema({ timestamps: true })
export class OnboardingCase {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: true })
  status: string; // Draft, In_Progress, Completed

  @Prop({ type: [String], default: [] })
  assignedTasks: string[];

  @Prop({ type: [String], default: [] })
  uploadedDocuments: string[];

  @Prop({ default: null })
  startDate?: Date;

  @Prop({ default: null })
  completionDate?: Date;
}

export const OnboardingCaseSchema =
  SchemaFactory.createForClass(OnboardingCase);
