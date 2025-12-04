// decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { SystemRole } from 'src/external-controller-services/enums/employee-profile.enums';

export const Roles = (...roles: SystemRole[]) => SetMetadata('roles', roles);