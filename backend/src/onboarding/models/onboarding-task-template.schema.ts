import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OnboardingTaskTemplateDocument =
  HydratedDocument<OnboardingTaskTemplate>;

@Schema({ timestamps: true })
export class OnboardingTaskTemplate {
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
}

export const OnboardingTaskTemplateSchema =
  SchemaFactory.createForClass(OnboardingTaskTemplate);
