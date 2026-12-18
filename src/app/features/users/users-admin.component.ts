import { PasswordToggleComponent } from '../../shared/password-toggle.component';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { UserAdminItem, ProvisionUserRequest } from '../../core/models/admin.models';

@Component({
  selector: 'app-users-admin',
  standalone: true,
  imports: [PasswordToggleComponent, CommonModule, ReactiveFormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <div class="header-badge-row">
            <h1>User Accounts & RBAC Governance</h1>
            <span class="badge badge-maroon">Super Admin Only</span>
          </div>
          <p class="subtitle">Module 14 — Provision system credentials, assign security roles, and enforce account suspension gates</p>
        </div>
        <button class="btn btn-primary" (click)="openProvisionModal()">
          👤 Provision New User
        </button>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <!-- Quick Stats & Search Bar -->
      <div class="summary-cards">
        <div class="stat-card">
          <div class="stat-num">{{ users.length }}</div>
          <div class="stat-label">Total Accounts</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ countByRole('ROLE_SUPER_ADMIN') }}</div>
          <div class="stat-label">Super Admins</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ countByRole('ROLE_ACADEMY_ADMIN') }}</div>
          <div class="stat-label">Academy Staff</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ countByRole('ROLE_INSTRUCTOR') }}</div>
          <div class="stat-label">Faculty Gurus</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ countByRole('ROLE_STUDENT') }}</div>
          <div class="stat-label">Students</div>
        </div>
      </div>

      <div class="table-card">
        <div class="search-bar-row">
          <input
            type="text"
            class="search-input"
            placeholder="Search by full name, email address or role..."
            [value]="searchTerm"
            (input)="onSearchChange($event)"
          />
          <span class="results-count">Showing {{ filteredUsers.length }} of {{ users.length }} users</span>
        </div>

        <div *ngIf="loading" class="empty-state">
          <div class="spinner"></div>
          <p>Loading security accounts directory...</p>
        </div>

        <div *ngIf="!loading && filteredUsers.length === 0" class="empty-state">
          <p>No user accounts found matching your query.</p>
        </div>

        <div *ngIf="!loading && filteredUsers.length > 0" class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>User / Identity</th>
                <th>Email Address</th>
                <th>Assigned Roles</th>
                <th>Account Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of filteredUsers">
                <td>
                  <strong class="user-fullname">{{ user.fullName }}</strong>
                  <span class="user-id">ID: #{{ user.id }}</span>
                </td>
                <td class="user-email">{{ user.email }}</td>
                <td>
                  <div class="roles-cell">
                    <span
                      *ngFor="let role of user.roles"
                      class="role-badge"
                      [ngClass]="getRoleClass(role)"
                    >
                      {{ formatRoleName(role) }}
                    </span>
                  </div>
                </td>
                <td>
                  <span
                    class="badge"
                    [class.badge-active]="user.accountStatus === 'ACTIVE'"
                    [class.badge-danger]="user.accountStatus === 'SUSPENDED'"
                    [class.badge-draft]="user.accountStatus === 'LOCKED'"
                  >
                    {{ user.accountStatus }}
                  </span>
                </td>
                <td class="last-login">
                  <span *ngIf="user.lastLoginAt">{{ user.lastLoginAt | date:'medium':'+0530' }} IST</span>
                  <span *ngIf="!user.lastLoginAt" class="never-logged">Never logged in</span>
                </td>
                <td>
                  <div class="btn-group">
                    <button
                      *ngIf="user.accountStatus === 'ACTIVE'"
                      class="btn-action btn-danger"
                      (click)="toggleStatus(user, 'SUSPENDED')"
                      title="Suspend user login access"
                    >
                      Suspend
                    </button>
                    <button
                      *ngIf="user.accountStatus === 'SUSPENDED' || user.accountStatus === 'LOCKED'"
                      class="btn-action btn-activate"
                      (click)="toggleStatus(user, 'ACTIVE')"
                      title="Reactivate user access"
                    >
                      Activate
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Provision User Modal -->
      <div *ngIf="showProvisionModal" class="modal-overlay" (click)="closeProvisionModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Provision System User</h2>
            <button class="btn-close" (click)="closeProvisionModal()">&times;</button>
          </div>

          <form [formGroup]="provisionForm" (ngSubmit)="onProvisionUser()">
            <div class="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                class="form-control"
                formControlName="fullName"
                placeholder="e.g. Smt. Priyamvada Natarajan"
              />
              <span class="error-msg" *ngIf="provisionForm.get('fullName')?.touched && provisionForm.get('fullName')?.invalid">
                Full name is required.
              </span>
            </div>

            <div class="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                class="form-control"
                formControlName="email"
                placeholder="e.g. priyamvada@academy.local"
              />
              <span class="error-msg" *ngIf="provisionForm.get('email')?.touched && provisionForm.get('email')?.invalid">
                Valid email address is required.
              </span>
            </div>

            <div class="form-group">
              <label>Password * (Minimum 8 characters)</label>
              <span class="password-entry"><input #passwordField1
                type="password"
                class="form-control"
                formControlName="password"
                placeholder="Temporary secure password"
              /><app-password-toggle [field]="passwordField1"/></span>
              <span class="error-msg" *ngIf="provisionForm.get('password')?.touched && provisionForm.get('password')?.invalid">
                Password must be at least 8 characters.
              </span>
            </div>

            <div class="form-group">
              <label>Assign System Role *</label>
              <select class="form-control" formControlName="role">
                <option value="ROLE_STUDENT">Student (Portal Access :4201)</option>
                <option value="ROLE_INSTRUCTOR">Instructor / Guru (Faculty Desk)</option>
                <option value="ROLE_ACADEMY_ADMIN">Academy Admin (Management Modules 1-13, 15)</option>
                <option value="ROLE_SUPER_ADMIN">Super Admin (Unrestricted System Governance)</option>
              </select>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-outline" (click)="closeProvisionModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="provisionForm.invalid || submitting">
                {{ submitting ? 'Provisioning...' : 'Provision User' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .header-badge-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .badge-maroon {
      background: #fdf2f4;
      color: #831843;
      border: 1px solid #fbcfe8;
      font-size: 0.75rem;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-weight: 700;
    }
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .stat-card {
      background: #fff;
      padding: 1.25rem 1rem;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .stat-num {
      font-family: var(--font-serif, serif);
      font-size: 1.75rem;
      font-weight: 700;
      color: #4a0e17;
    }
    .stat-label {
      font-size: 0.8rem;
      color: #6b7280;
      text-transform: uppercase;
      font-weight: 600;
      margin-top: 0.25rem;
    }
    .search-bar-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: #fcfbf9;
      gap: 1rem;
    }
    .search-input {
      flex: 1;
      max-width: 450px;
      padding: 0.55rem 0.85rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.9rem;
      &:focus {
        outline: 2px solid #d97706;
      }
    }
    .results-count {
      font-size: 0.85rem;
      color: #6b7280;
    }
    .user-fullname {
      display: block;
      color: #111827;
      font-size: 0.95rem;
    }
    .user-id {
      display: block;
      font-size: 0.75rem;
      color: #9ca3af;
    }
    .user-email {
      font-family: monospace;
      font-size: 0.88rem;
      color: #374151;
    }
    .roles-cell {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    .role-badge {
      display: inline-block;
      padding: 0.2rem 0.55rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .role-super {
      background: #fdf2f4;
      color: #831843;
      border: 1px solid #fbcfe8;
    }
    .role-admin {
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fde68a;
    }
    .role-instructor {
      background: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
    }
    .role-student {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .last-login {
      font-size: 0.85rem;
      color: #4b5563;
    }
    .never-logged {
      font-style: italic;
      color: #9ca3af;
    }
    .btn-group {
      display: flex;
      gap: 0.5rem;
    }
    .btn-action {
      padding: 0.35rem 0.75rem;
      font-size: 0.8rem;
      font-weight: 600;
      border-radius: 4px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.2s;
    }
    .btn-danger {
      background: #fee2e2;
      color: #991b1b;
      border-color: #fca5a5;
      &:hover {
        background: #fecaca;
      }
    }
    .btn-activate {
      background: #dcfce7;
      color: #166534;
      border-color: #86efac;
      &:hover {
        background: #bbf7d0;
      }
    }
    .empty-state {
      padding: 3rem;
      text-align: center;
      color: #6b7280;
    }
    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid #e5e7eb;
      border-top-color: #4a0e17;
      border-radius: 50%;
      margin: 0 auto 1rem;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class UsersAdminComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);
  private fb = inject(FormBuilder);

  users: UserAdminItem[] = [];
  searchTerm = '';
  loading = false;
  submitting = false;
  showProvisionModal = false;
  notification = '';

  provisionForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['ROLE_INSTRUCTOR', Validators.required]
  });

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loading = true;
    this.adminApi.getUsers().subscribe({
      next: (res) => {
        this.cdr.markForCheck();
        this.users = res;
        this.loading = false;
      },
      error: () => {
        this.cdr.markForCheck();
        this.loading = false;
      }
    });
  }

  get filteredUsers(): UserAdminItem[] {
    if (!this.searchTerm.trim()) return this.users;
    const term = this.searchTerm.toLowerCase();
    return this.users.filter(u =>
      u.fullName.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.roles.some(r => r.toLowerCase().includes(term))
    );
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
  }

  countByRole(role: string): number {
    return this.users.filter(u => u.roles.includes(role)).length;
  }

  formatRoleName(role: string): string {
    switch (role) {
      case 'ROLE_SUPER_ADMIN': return 'Super Admin';
      case 'ROLE_ACADEMY_ADMIN': return 'Academy Staff';
      case 'ROLE_INSTRUCTOR': return 'Instructor / Guru';
      case 'ROLE_STUDENT': return 'Student';
      default: return role.replace('ROLE_', '');
    }
  }

  getRoleClass(role: string): string {
    switch (role) {
      case 'ROLE_SUPER_ADMIN': return 'role-super';
      case 'ROLE_ACADEMY_ADMIN': return 'role-admin';
      case 'ROLE_INSTRUCTOR': return 'role-instructor';
      case 'ROLE_STUDENT': return 'role-student';
      default: return '';
    }
  }

  toggleStatus(user: UserAdminItem, newStatus: 'ACTIVE' | 'SUSPENDED'): void {
    const actionDesc = newStatus === 'SUSPENDED' ? 'suspend' : 'activate';
    if (!confirm(`Are you sure you want to ${actionDesc} access for ${user.email}?`)) {
      return;
    }

    this.adminApi.updateUserStatus(user.id, newStatus).subscribe({
      next: () => {
        this.cdr.markForCheck();
        user.accountStatus = newStatus;
        this.notification = `User ${user.email} is now ${newStatus}.`;
        setTimeout(() => this.notification = '', 4000);
      }
    });
  }

  openProvisionModal(): void {
    this.provisionForm.reset({
      fullName: '',
      email: '',
      password: '',
      role: 'ROLE_INSTRUCTOR'
    });
    this.showProvisionModal = true;
  }

  closeProvisionModal(): void {
    this.showProvisionModal = false;
  }

  onProvisionUser(): void {
    if (this.provisionForm.invalid) return;

    this.submitting = true;
    const val = this.provisionForm.value;
    const req: ProvisionUserRequest = {
      fullName: val.fullName,
      email: val.email,
      password: val.password,
      role: val.role
    };

    this.adminApi.provisionUser(req).subscribe({
      next: (created) => {
        this.cdr.markForCheck();
        this.submitting = false;
        this.users = [created, ...this.users];
        this.notification = `User ${created.email} successfully provisioned with role ${this.formatRoleName(val.role)}.`;
        this.closeProvisionModal();
        setTimeout(() => this.notification = '', 4500);
      },
      error: () => {
        this.cdr.markForCheck();
        this.submitting = false;
      }
    });
  }
}
