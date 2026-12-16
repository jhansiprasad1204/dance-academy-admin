import { inject } from '@angular/core';
import { CanActivateFn, CanActivateChildFn, CanMatchFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AdminAuthService } from './admin-auth.service';

export const adminAuthGuard: CanActivateFn = (_, state) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  return auth.restoreSession().pipe(
    map(valid => valid || router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }))
  );
};

export const adminAuthMatchGuard: CanMatchFn = (_, segments) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  const returnUrl = '/' + segments.map(s => s.path).join('/');
  return auth.restoreSession().pipe(
    map(valid => valid || router.createUrlTree(['/login'], { queryParams: { returnUrl } }))
  );
};

function checkStaffRole(path: string | undefined) {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  if (!auth.currentUser() || !auth.getToken()) return router.parseUrl('/login');
  const home = auth.isAcademyAdmin() ? '/dashboard' : '/my-classes';
  switch (path) {
    case '':
      return true;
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
}

export const staffRoleGuard: CanActivateChildFn = route => checkStaffRole(route.routeConfig?.path);

export const staffRoleMatchGuard: CanMatchFn = route => checkStaffRole(route.path);
