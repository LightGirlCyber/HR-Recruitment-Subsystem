import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OnboardingTaskDocument = HydratedDocument<OnboardingTask>;

@Schema({ timestamps: true })
export class OnboardingTask {
  @Prop({ required: true })
  caseId: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop()
  assignedRole?: string;

  @Prop()
  dueInDays?: number;

  @Prop({ type: [String], default: [] })
  dependencies?: string[];

  @Prop({ default: 'Pending' })
  status: string; // Pending, In_Progress, Completed
}

export const OnboardingTaskSchema =
  SchemaFactory.createForClass(OnboardingTask);
