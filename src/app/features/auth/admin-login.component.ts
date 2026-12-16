import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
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

        <div *ngIf="errorMessage" class="alert-box error" role="alert">
          {{ errorMessage }}
        </div>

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
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••••••"
              [class.invalid]="isFieldInvalid('password')"
              autocomplete="current-password"
            />
            <small *ngIf="isFieldInvalid('password')" class="field-error">
              Password is required.
            </small>
          </div>

          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="!loading">Enter Management Console &rarr;</span>
            <span *ngIf="loading">Authenticating Session...</span>
          </button>
        </form>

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
