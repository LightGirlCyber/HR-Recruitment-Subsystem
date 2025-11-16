import { Module } from '@nestjs/common';
import { OffboardingService } from './offboarding.service';
import { OffboardingController } from './offboarding.controller';

@Module({
  controllers: [OffboardingController],
  providers: [OffboardingService],
})
export class OffboardingModule {}
