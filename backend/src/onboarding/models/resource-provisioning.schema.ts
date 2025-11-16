import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class ResourceProvisioning {
  @Prop({ required: true })
  caseId: string;

  @Prop({ required: true })
  resourceType: string; // Laptop, Email, Access, Software

  @Prop({ required: true })
  status: string; // Requested, Assigned, Completed

  @Prop()
  assignedBy?: string;
}

export const ResourceProvisioningSchema =
  SchemaFactory.createForClass(ResourceProvisioning);
