import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminAuthService } from './admin-auth.service';

export const adminJwtInterceptor: HttpInterceptorFn = (req, next) => {
  const api = new URL(environment.apiBaseUrl + '/', document.baseURI);
  const target = new URL(req.url, document.baseURI);
  if (target.origin !== api.origin || !target.pathname.startsWith(api.pathname)) return next(req);
  const path = target.pathname.slice(api.pathname.length);
  if (!path.startsWith('admin/') && !['auth/avatar/read', 'auth/avatar', 'auth/me', 'auth/change-password', 'auth/logout'].includes(path)) {
    return next(req);
  }

  const auth = inject(AdminAuthService);
  const session = auth.sessionVersion;
  const token = auth.getToken();
  if (!token) return next(req);
  const send = (value: string) => next(req.clone({ setHeaders: { Authorization: 'Bearer ' + value } }));
  return send(token).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || path === 'auth/logout') return throwError(() => error);
      const current = auth.getToken();
      if (!current || session !== auth.sessionVersion) return throwError(() => error);
      // Another request may already have completed the refresh.
      const replacement = current === token ? auth.refreshToken() : of(current);
      return replacement.pipe(
        catchError(failure => {
          auth.expireSession(token);
          return throwError(() => failure);
        }),
        switchMap(value => send(value).pipe(
          catchError(failure => {
            if (failure.status === 401) auth.expireSession(value);
            return throwError(() => failure);
          })
        ))
      );
    })
  );
};
