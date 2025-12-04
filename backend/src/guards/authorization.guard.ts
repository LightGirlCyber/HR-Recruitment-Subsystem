import { 
    Injectable, 
    CanActivate, 
    ExecutionContext, 
    UnauthorizedException, 
    ForbiddenException 
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SystemRole } from 'src/external-controller-services/enums/employee-profile.enums';

@Injectable()
export class AuthorizationGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<SystemRole[]>('roles', [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        if (!user) {
            throw new UnauthorizedException('No user attached');
        }

        // Handle both single role and multiple roles
        const userRoles = Array.isArray(user.roles) ? user.roles : [user.role];

        const hasRole = requiredRoles.some(role => userRoles.includes(role));

        if (!hasRole) {
            throw new ForbiddenException(
                `Access denied. Required roles: ${requiredRoles.join(', ')}`
            );
        }

        return true;
    }
}