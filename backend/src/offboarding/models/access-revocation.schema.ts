import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Employee } from '../../employee.schema';

export enum RevocationStatus {
  Pending = 'pending',
  Revoked = 'revoked',
  Failed = 'failed',
}

export type SystemAccessRevocationDocument = HydratedDocument<SystemAccessRevocation>;

@Schema({ timestamps: true })
export class SystemAccessRevocation {
  @Prop({ type: Types.ObjectId, ref: 'OffboardingCase', required: true })
  offboardingCaseId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Employee.name, required: true })
  employeeId: Types.ObjectId;

  @Prop({ type: String, required: true })
  systemName: string;

  @Prop({ type: String })
  username: string;

  @Prop({
    type: String,
    enum: Object.values(RevocationStatus),
    required: true,
    default: RevocationStatus.Pending,
  })
  status: RevocationStatus;

  @Prop({ type: Date })
  scheduledRevocationDate: Date;

  @Prop({ type: Date })
  revokedAt: Date;

  @Prop({ type: Types.ObjectId, ref: Employee.name })
  revokedBy: Types.ObjectId;

  @Prop({ type: String })
  failureReason: string;
}

export const SystemAccessRevocationSchema = SchemaFactory.createForClass(SystemAccessRevocation);