import { PasswordToggleComponent } from '../../shared/password-toggle.component';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [PasswordToggleComponent, CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card">
        <div class="brand-header">
          <div class="logo-symbol">
            <svg viewBox="0 0 24 24" fill="currentColor" class="nataraja-icon">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
            </svg>
          </div>
          <h1>Academy Admin & Faculty</h1>
          <p class="subtitle">Operational Console & Instructor Desk</p>
        </div>

        <nav class="auth-options" aria-label="Account access">
          <button type="button" [class.active]="mode === 'login'" (click)="switchMode('login')" [disabled]="loading">Login</button>
          <a href="http://localhost:4201/login?mode=register">Register as student</a>
        </nav>
        @if (notice) { <p class="notice" role="status">{{ notice }}</p> }
        <div *ngIf="errorMessage" class="alert-box error" role="alert">
          {{ errorMessage }}
        </div>

        @if (mode === 'login') {
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <div class="form-group">
            <label for="email">Staff / Guru Email Address</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="e.g. admin@academy.local"
              [class.invalid]="isFieldInvalid('email')"
              autocomplete="email"
            />
            <small *ngIf="isFieldInvalid('email')" class="field-error">
              Valid institutional email is required.
            </small>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <span class="password-entry"><input #passwordField1
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••••••"
              [class.invalid]="isFieldInvalid('password')"
              autocomplete="current-password"
            /><app-password-toggle [field]="passwordField1"/></span>
            <small *ngIf="isFieldInvalid('password')" class="field-error">
              Password is required.
            </small>
          </div>

          <button type="button" class="text-action" [disabled]="loading" (click)="switchMode('reset')">Forgot password?</button>
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="!loading">Log in &rarr;</span>
            <span *ngIf="loading">Authenticating Session...</span>
          </button>
        </form>

        } @else {
          <form class="login-form" [formGroup]="verification" (ngSubmit)="submitVerification()">
            <h2>{{ mode === 'register' ? 'Register as a student' : !codeSent ? 'Reset password' : !resetToken ? 'Verify your email' : 'Choose a new password' }}</h2>
            <div class="form-group">
              <label for="email">Email address</label>
              <input id="email" type="email" autocomplete="email" formControlName="email" maxlength="191" [readOnly]="codeSent || loading">
            </div>
            @if (codeSent && !resetToken) {
              <div class="form-group">
                <label for="code">Six-digit email code</label>
                <input id="code" formControlName="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" [readOnly]="loading">
              </div>
            }
            @if (codeSent && (mode === 'register' || resetToken)) {

              <div class="form-group">
                <label for="newPassword">{{ mode === 'reset' ? 'New password' : 'Password' }}</label>
                <span class="password-entry"><input #passwordField2 id="newPassword" type="password" formControlName="newPassword" autocomplete="new-password" maxlength="72" placeholder="At least 8 characters"><app-password-toggle [field]="passwordField2"/></span>
              </div>
              <div class="form-group">
                <label for="confirm">Confirm password</label>
                <span class="password-entry"><input #passwordField3 id="confirm" type="password" formControlName="confirm" autocomplete="new-password" maxlength="72"><app-password-toggle [field]="passwordField3"/></span>
              </div>
            }
            @if (codeSent && !resetToken) {
              <div class="code-options">
                <button type="button" class="text-action" [disabled]="loading" (click)="switchMode(mode)">Change email</button>
                <button type="button" class="text-action" [disabled]="loading" (click)="sendCode()">Resend code</button>
              </div>
            }
            <div class="verification-actions">
              @if (mode === 'reset' && resetToken) {
                <button class="btn btn-secondary btn-block" type="button" [disabled]="loading" (click)="switchMode('login')">Cancel</button>
              }
              <button class="btn btn-primary btn-block" type="submit" [disabled]="loading">
                {{ loading ? 'Please wait...' : !codeSent ? 'Send verification code' : mode === 'register' ? 'Create student account' : !resetToken ? 'Verify OTP' : 'Reset password' }}
              </button>
            </div>
          </form>
        }
        <div class="card-footer">
          <a href="http://localhost:4200" class="back-link">&larr; Return to Academy Public Site</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      background: radial-gradient(circle at 50% 20%, #4a0e17 0%, #1e0509 100%);
    }

    .login-card {
      width: 100%;
      max-width: 480px;
      background: #ffffff;
      border-radius: 16px;
      padding: 2.25rem 2rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(217, 119, 6, 0.3);
    }

    .brand-header {
      text-align: center;
      margin-bottom: 1.5rem;

      .logo-symbol {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 52px;
        height: 52px;
        background: #fef3c7;
        color: #d97706;
        border-radius: 12px;
        margin-bottom: 0.75rem;

        .nataraja-icon {
          width: 30px;
          height: 30px;
        }
      }

      h1 {
        font-size: 1.6rem;
        color: #4a0e17;
      }

      .subtitle {
        font-size: 0.85rem;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
    }

    .alert-box {
      padding: 0.85rem 1rem;
      border-radius: 8px;
      font-size: 0.875rem;
      margin-bottom: 1.25rem;

      &.error {
        background-color: #fee2e2;
        color: #991b1b;
        border: 1px solid #f87171;
      }
    }

    /* Role Quick Selector */
    .auth-options {
      display: flex; background: #f3e9dc; border-radius: 10px; padding: .25rem; margin-bottom: 1.25rem;
      a, button { flex: 1; text-align: center; background: transparent; font: inherit; font-size: .9rem;
        padding: .65rem .25rem; cursor: pointer; border: 0; border-radius: 7px; color: #4a0e17; font-weight: 650; }
      .active { background: #4a0e17; color: white; }
    }
    .login-form h2 { font-size: 1.2rem; color: #4a0e17; }
    .notice { margin: 0 0 1rem; color: #14532d; font-size: .9rem; }
    .code-options { display: flex; justify-content: space-between; }
    .text-action {
      align-self: flex-end; background: transparent; border: none; color: #751b29;
      cursor: pointer; font: inherit; font-size: .9rem; text-decoration: underline;
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;

      label {
        font-size: 0.85rem;
        font-weight: 600;
        color: #374151;
      }

      input {
        padding: 0.7rem 0.85rem;
        border-radius: 8px;
        border: 1px solid #d1d5db;
        font-size: 0.95rem;
        font-family: inherit;

        &:focus {
          border-color: #d97706;
          outline: none;
          box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.15);
        }

        &.invalid {
          border-color: #ef4444;
          background: #fef2f2;
        }
      }

      .field-error {
        color: #dc2626;
        font-size: 0.75rem;
      }
    }

    .verification-actions {
      display: flex;
      gap: 0.75rem;
    }

    .verification-actions .btn-secondary {
      width: auto;
      flex-shrink: 0;
    }

    .btn-block {
      width: 100%;
      margin-top: 0.5rem;
      padding: 0.8rem;
    }

    .card-footer {
      text-align: center;
      margin-top: 1.25rem;

      .back-link {
        font-size: 0.85rem;
        color: #6b7280;

        &:hover {
          color: #4a0e17;
          text-decoration: underline;
        }
      }
    }
  `]
})
export class AdminLoginComponent {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private authService = inject(AdminAuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private readonly http = inject(HttpClient);
  private readonly endpoint = environment.apiBaseUrl + '/auth/';
  mode: 'login' | 'register' | 'reset' = 'login';
  codeSent = false;
  protected resetToken = '';
  notice = '';
  readonly verification = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    code: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required]
  });

  switchMode(mode: 'login' | 'register' | 'reset') {
    if (this.loading) return;
    const email = this.mode === 'login' ? this.loginForm.value.email : this.verification.controls.email.value;
    this.loginForm.reset({email, password: ''});
    this.verification.reset({email});
    this.mode = mode;
    this.codeSent = false;
    this.resetToken = '';
    this.verification.controls.code.enable();
    this.errorMessage = this.notice = '';
  }

  submitVerification() {
    if (this.loading) return;
    if (!this.codeSent) return this.sendCode();
    if (this.mode === 'reset' && !this.resetToken) return this.verifyResetCode();
    this.complete();
  }

  private verifyResetCode() {
    const { email, code } = this.verification.controls;
    if (email.invalid || code.invalid) {
      this.errorMessage = 'Enter the six-digit code from your email.';
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.http.post<{data: {resetToken: string}}>(this.endpoint + 'verify-reset-code',
      {email: email.value, code: code.value}).subscribe({
      next: response => {
        this.resetToken = response.data.resetToken;
        code.reset();
        code.disable();
        this.loading = false;
        this.notice = 'Email verified. Enter your new password within 5 minutes.';
        this.changeDetector.markForCheck();
      },
      error: err => this.verificationFailed(err.status, false)
    });
  }

  sendCode() {
    if (this.loading || this.resetToken) return;
    const email = this.verification.controls.email;
    email.setValue(email.value.trim());
    if (email.invalid) {
      this.errorMessage = 'Enter a valid email address.';
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    const path = 'forgot-password';
    this.http.post(this.endpoint + path, {email: email.value}).subscribe({
      next: () => {
        this.loading = false;
        this.codeSent = true;
        this.verification.controls.code.reset();
        this.notice = this.mode === 'reset'
          ? 'If your account is active, check your email for a code. It expires in 10 minutes.'
          : 'Check your email for a code valid for 10 minutes. Already registered? Log in instead.';
        this.changeDetector.markForCheck();
      },
      error: err => this.verificationFailed(err.status, true, err.error?.detail)
    });
  }

  private complete() {
    if (this.loading || (this.mode === 'reset' && !this.resetToken)) return;
    const {email, code, newPassword, confirm} = this.verification.getRawValue();
    if (this.verification.invalid || !newPassword.trim()) {
      this.errorMessage = this.mode === 'reset'
        ? 'Enter and confirm a password of at least 8 characters.'
        : 'Complete all fields with a six-digit code and a password of at least 8 characters.';
      return;
    }
    if (new TextEncoder().encode(newPassword).length > 72) {
      this.errorMessage = 'Use a shorter password (maximum 72 bytes).';
      return;
    }
    if (confirm !== newPassword) {
      this.errorMessage = 'The passwords do not match.';
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    const request = this.http.post(this.endpoint + 'reset-password', {email, resetToken: this.resetToken, newPassword});
    request.subscribe({
      next: () => {
        this.loading = false;
        const registered = this.mode === 'register';
        this.switchMode('login');
        this.notice = registered ? 'Student account created. Log in to continue.' : 'Password reset. Log in with your new password.';
        this.changeDetector.markForCheck();
      },
      error: err => this.verificationFailed(err.status, false)
    });
  }

  private verificationFailed(status: number, sending: boolean, detail?: string) {
    this.loading = false;
    if (!sending && this.resetToken && (status === 400 || status === 429)) {
      this.switchMode('reset');
      this.errorMessage = status === 429 ? 'Too many attempts. Try again in 15 minutes.'
        : 'Your verification has expired. Request a new code to continue.';
      this.changeDetector.markForCheck();
      return;
    }
    if (sending && !this.codeSent) this.notice = '';
    this.errorMessage = sending && status === 422
      ? (this.mode === 'reset'
        ? 'Demo addresses cannot receive email. Ask the academy to change your login to a real email address.'
        : 'Use a real email address where you can receive the verification code.')
      : sending && status === 503 && detail?.startsWith('The academy has not configured')
      ? 'The academy has not set up outgoing email yet. Please contact the academy.'
      : status === 429
      ? (sending ? 'Wait a minute before resending. Up to 3 codes every 15 minutes.' : 'Too many attempts. Try again in 15 minutes.')
      : status === 400 ? 'Check your details and use the latest six-digit code before it expires.'
      : 'Email verification is unavailable. Contact the academy or try again later.';
    this.changeDetector.markForCheck();
  }

  loading = false;
  errorMessage = '';

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  isFieldInvalid(name: string): boolean {
    const field = this.loginForm.get(name);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.loading) return;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.loading = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const home = this.authService.isAcademyAdmin() ? '/dashboard' : '/my-classes';
        const target = returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : home;
        void this.router.navigateByUrl(target, { replaceUrl: true });
      },
      error: (err) => {
        this.loading = false;
        if (err.message?.startsWith('Access denied')) {
          this.errorMessage = err.message;
        } else if (err.status === 401 || err.status === 400) {
          this.errorMessage = 'Invalid email or password.';
        } else if (err.status === 429) {
          this.errorMessage = 'Too many attempts. Try again in 15 minutes or reset your password.';
        } else if (err.status === 403) {
          this.errorMessage = 'This account cannot sign in. Contact the academy.';
        } else {
          this.errorMessage = 'Sign-in is unavailable. Please try again shortly.';
        }
        this.changeDetector.markForCheck();
      }
    });
  }
}
