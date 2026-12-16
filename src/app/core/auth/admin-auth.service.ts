import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AdminAuthResponse, AdminUser } from '../models/admin.models';

const ACCESS = 'admin_access_token';
const REFRESH = 'admin_refresh_token';
const PORTAL_ROLES = ['ROLE_SUPER_ADMIN', 'ROLE_ACADEMY_ADMIN', 'ROLE_INSTRUCTOR'];

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly base = environment.apiBaseUrl + '/auth';
  private readonly user = signal<AdminUser | null>(null);
  private refreshing?: Observable<string>;
  private generation = 0;

  readonly currentUser = this.user.asReadonly();

  readonly isSuperAdmin = computed(() => this.currentUser()?.roles.includes('ROLE_SUPER_ADMIN') ?? false);
  readonly isAcademyAdmin = computed(() =>
    this.isSuperAdmin() || !!this.currentUser()?.roles.includes('ROLE_ACADEMY_ADMIN'));
  readonly isInstructor = computed(() => this.currentUser()?.roles.includes('ROLE_INSTRUCTOR') ?? false);

  constructor() {
    // Discard legacy offline sessions. Roles are only accepted from Identity.
    for (const key of [ACCESS, REFRESH, 'admin_user']) localStorage.removeItem(key);
  }

  get sessionVersion(): number { return this.generation; }

  getToken(): string | null {
    return sessionStorage.getItem(ACCESS);
  }

  login(credentials: { email: string; password: string }): Observable<AdminAuthResponse> {
    this.clearSession();
    const generation = this.generation;
    return this.http.post<ApiResponse<AdminAuthResponse>>(this.base + '/login', credentials).pipe(
      map(response => response.data),
      tap(session => this.acceptSession(session, generation))
    );
  }

  restoreSession(): Observable<boolean> {
    if (this.currentUser() && this.getToken()) return of(true);
    if (!this.getToken()) return of(false);
    const generation = this.generation;
    return this.http.post<ApiResponse<AdminUser>>(this.base + '/me', null).pipe(
      map(response => {
        if (generation !== this.generation) return false;
        this.acceptUser(response.data);
        return true;
      }),
      catchError(() => {
        if (generation === this.generation) this.clearSession();
        return of(false);
      })
    );
  }

  refreshToken(): Observable<string> {
    if (this.refreshing) return this.refreshing;
    const refreshToken = sessionStorage.getItem(REFRESH);
    if (!refreshToken) return throwError(() => new Error('Sign in again.'));
    const generation = this.generation;
    // All requests that failed with the same expired token share one refresh.
    this.refreshing = this.http.post<ApiResponse<AdminAuthResponse>>(this.base + '/refresh', { refreshToken }).pipe(
      map(response => {
        this.acceptSession(response.data, generation);
        return response.data.accessToken;
      }),
      finalize(() => {
        if (generation === this.generation) this.refreshing = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    return this.refreshing;
  }

  logout(): void {
    const refreshToken = sessionStorage.getItem(REFRESH);
    this.http.post(this.base + '/logout', refreshToken ? { refreshToken } : {}).subscribe({ error: () => {} });
    this.clearSession();
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  expireSession(token: string): void {
    if (this.getToken() !== token) return;
    const active = !!this.currentUser();
    this.clearSession();
    if (active) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url }, replaceUrl: true });
    }
  }

  private acceptSession(session: AdminAuthResponse, generation: number): void {
    if (this.generation !== generation || !session?.accessToken || !session.refreshToken ||
        session.tokenType !== 'Bearer') {
      throw new Error('Invalid sign-in response.');
    }
    this.acceptUser(session.user);
    sessionStorage.setItem(ACCESS, session.accessToken);
    sessionStorage.setItem(REFRESH, session.refreshToken);
  }

  private acceptUser(user: AdminUser): void {
    if (!Array.isArray(user?.roles) || !user.roles.some(role => PORTAL_ROLES.includes(role))) {
      throw new Error('Access denied. This account cannot use the staff portal.');
    }
    this.user.set(user);
  }

  private clearSession(): void {
    this.generation++;
    this.refreshing = undefined;
    this.user.set(null);
    sessionStorage.removeItem(ACCESS);
    sessionStorage.removeItem(REFRESH);
  }
}
