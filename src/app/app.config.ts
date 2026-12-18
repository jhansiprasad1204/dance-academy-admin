import { showDialog } from './shared/dialog';
import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { adminJwtInterceptor } from './core/auth/admin-jwt.interceptor';

const showAdminError: HttpInterceptorFn = (request, next) => next(request).pipe(
  tap({ error: error => {
    if (!request.url.includes('/admin/') || ![400, 403, 404, 409, 413, 422, 504].includes(error.status)) return;
    const problem = error.error;
    const message = error.status === 504 ? 'The service timed out. Refresh data to verify the change before retrying.'
      : problem?.detail || problem?.message || problem?.title || 'Could not complete this action.';
    void showDialog(error.status === 409 ? 'Conflict' : 'Action unavailable', message);
  } })
);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })
    ),
    provideHttpClient(withInterceptors([showAdminError, adminJwtInterceptor]))
  ]
};
