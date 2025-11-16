import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { OnboardingController } from './onboarding.controller';
import { OnboardingService } from './onboarding.service';

import {
  OnboardingDocument,
  OnboardingDocumentSchema,
} from './models/onboarding-document.schema';

import {
  OnboardingTask,
  OnboardingTaskSchema,
} from './models/onboarding-task.schema';

import {
  PayrollInitiation,
  PayrollInitiationSchema,
} from './models/payroll-initiation.schema';

import {
  PhysicalResourceProvisioning,
  PhysicalResourceProvisioningSchema,
} from './models/physical-resource-provisioning.schema';

import {
  SystemAccessProvisioning,
  SystemAccessProvisioningSchema,
} from './models/system-access-provisioning.schema';

// If you REALLY have this file & schema, keep this import.
// If not, delete both this import and its entry in forFeature.
/*
import {
  PayrollInitiationLog,
  PayrollInitiationLogSchema,
} from './models/payroll-initiation-log.schema';
*/

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: OnboardingDocument.name, schema: OnboardingDocumentSchema },
      { name: OnboardingTask.name, schema: OnboardingTaskSchema },
      { name: PayrollInitiation.name, schema: PayrollInitiationSchema },
      {
        name: PhysicalResourceProvisioning.name,
        schema: PhysicalResourceProvisioningSchema,
      },
      {
        name: SystemAccessProvisioning.name,
        schema: SystemAccessProvisioningSchema,
      },
      // Uncomment only if PayrollInitiationLog exists:
      // { name: PayrollInitiationLog.name, schema: PayrollInitiationLogSchema },
    ]),
  ],
  controllers: [OnboardingController],
  providers: [OnboardingService],
  exports: [OnboardingService],
})
export class OnboardingModule {}
