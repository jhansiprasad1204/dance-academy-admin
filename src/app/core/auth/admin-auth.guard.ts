import { inject } from '@angular/core';
import { CanActivateFn, Router, CanActivateChildFn } from '@angular/router';
import { map } from 'rxjs';
import { AdminAuthService } from './admin-auth.service';

export const adminAuthGuard: CanActivateFn = (_, state) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  return auth.restoreSession().pipe(
    map(valid => valid || router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }))
  );
};

export const staffRoleGuard: CanActivateChildFn = route => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  if (!auth.currentUser() || !auth.getToken()) return router.parseUrl('/login');
  const home = auth.isAcademyAdmin() ? '/dashboard' : '/my-classes';
  switch (route.routeConfig?.path) {
    case 'my-classes':
    case 'my-sessions':
      return auth.isInstructor() || router.parseUrl(home);
    case 'attendance-marking':
      return auth.isAcademyAdmin() || auth.isInstructor() || router.parseUrl('/login');
    case 'users-admin':
    case 'audit-logs':
      return auth.isSuperAdmin() || router.parseUrl(home);
    default:
      return auth.isAcademyAdmin() || router.parseUrl(home);
  }
};
