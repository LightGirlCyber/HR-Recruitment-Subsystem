import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { OnboardingController } from './onboarding.controller';
import { OnboardingService } from './onboarding.service';

import {
  OnboardingCase,
  OnboardingCaseSchema,
} from './models/onboarding-case.schema';

import {
  OnboardingDocument,
  OnboardingDocumentSchema,
} from './models/onboarding-document.schema';

import {
  OnboardingTaskTemplate,
  OnboardingTaskTemplateSchema,
} from './models/onboarding-task-template.schema';

import {
  OnboardingTask,
  OnboardingTaskSchema,
} from './models/onboarding-task.schema';

import {
  PayrollInitiationLog,
  PayrollInitiationLogSchema,
} from './models/payroll-initiation-log.schema';

import {
  ResourceProvisioning,
  ResourceProvisioningSchema,
} from './models/resource-provisioning.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: OnboardingCase.name, schema: OnboardingCaseSchema },
      { name: OnboardingDocument.name, schema: OnboardingDocumentSchema },
      { name: OnboardingTaskTemplate.name, schema: OnboardingTaskTemplateSchema },
      { name: OnboardingTask.name, schema: OnboardingTaskSchema },
      {
        name: PayrollInitiationLog.name,
        schema: PayrollInitiationLogSchema,
      },
      {
        name: ResourceProvisioning.name,
        schema: ResourceProvisioningSchema,
      },
    ]),
  ],
  controllers: [OnboardingController],
  providers: [OnboardingService],
  exports: [OnboardingService],
})
export class OnboardingModule {}

export default OnboardingModule;
