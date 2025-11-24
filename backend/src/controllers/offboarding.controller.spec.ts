import { Test, TestingModule } from '@nestjs/testing';
import { OffboardingController } from './offboarding.controller';
// stubbed OffboardingService for tests (avoids missing module import)
class OffboardingService {}

describe('OffboardingController', () => {
  let controller: OffboardingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffboardingController],
      providers: [OffboardingService],
    }).compile();

    controller = module.get<OffboardingController>(OffboardingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});