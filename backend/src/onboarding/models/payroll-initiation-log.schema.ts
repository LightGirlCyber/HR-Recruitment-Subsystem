import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class PayrollInitiationLog {
  @Prop({ required: true })
  caseId: string;

  @Prop({ required: true })
  payrollType: string; // Salary, Allowance, Benefits

  @Prop({ required: true })
  initiatedBy: string;

  @Prop()
  notes?: string;
}

export const PayrollInitiationLogSchema =
  SchemaFactory.createForClass(PayrollInitiationLog);
