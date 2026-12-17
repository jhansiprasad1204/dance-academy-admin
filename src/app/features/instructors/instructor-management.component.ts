import { AdminAuthService } from '../../core/auth/admin-auth.service';
import { CreateRecordComponent, RemoveRecordComponent } from '../../shared/record-actions.component';
import { rxResource } from '@angular/core/rxjs-interop';
import { InstructorAdminItem } from '../../core/models/admin.models';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../core/services/admin-api.service';

@Component({
  selector: 'app-instructor-management',
  standalone: true,
  imports: [CreateRecordComponent, RemoveRecordComponent, CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Faculty & Gurus Roster</h1>
          <p class="subtitle">Module 3 — Classical Gurus, Specialization Styles, Profiles & Cohort Assignments</p>
        </div>
        @if (auth.isSuperAdmin()) {<app-create-record resource="instructors" label="instructor" (saved)="refreshData()"/> }
      </div>

      @if (message()) { <p role="status">{{ message() }}</p> }
      @if (instructors.isLoading()) {
        <p role="status">Loading instructors…</p>
      } @else if (instructors.error()) {
        <div role="alert">
          Unable to load instructors.
          <button type="button" class="btn btn-secondary btn-sm" (click)="instructors.reload()">Retry</button>
        </div>
      } @else if (!instructors.value()?.length) {
        <p role="status">No instructors found.</p>
      } @else {
        <div class="instructors-grid">
          <div *ngFor="let guru of instructors.value()" class="guru-card">
            <div class="guru-top">
              <span class="emp-code">{{ guru.employeeNumber }}</span>
              <span
                class="badge"
                [class.badge-active]="guru.status === 'ACTIVE'"
                [class.badge-warning]="guru.status === 'ON_LEAVE'"
                [class.badge-danger]="guru.status === 'INACTIVE'"
              >
                {{ guru.status }}
              </span>
            </div>

            <div class="guru-profile-header">
              <div class="guru-avatar">{{ getInitials(guru.fullName) }}</div>
              <div class="guru-names">
                <h3>{{ guru.fullName }}</h3>
                <span *ngIf="guru.email" class="guru-contact">{{ guru.email }} &bull; {{ guru.phone }}</span>
              </div>
            </div>

            <div class="access-row">
              <div>
                <span>Access</span>
                <strong>{{ guru.superAdmin ? 'Super Admin' : 'Admin' }}</strong>
              </div>
              @if (auth.isSuperAdmin()) {
                <button type="button" role="switch" class="access-switch"
                  [attr.aria-label]="'Super Admin access for ' + guru.fullName"
                  [attr.aria-checked]="guru.superAdmin"
                  [disabled]="saving() || !!disabledReason(guru)"
                  (click)="toggleRole(guru)"></button>
              }
            </div>
            @if (auth.isSuperAdmin()) {
              @if (disabledReason(guru); as reason) { <small>{{ reason }}</small> }
            }
            <div class="profile-actions">
              @if (auth.isAcademyAdmin()) {
                <button type="button" class="btn btn-secondary btn-sm" [disabled]="saving()"
                        [attr.aria-label]="'Edit profile for ' + guru.fullName"
                        (click)="openEdit(guru, editForm, editor)">Edit profile</button>
              }
              @if (auth.isSuperAdmin() && !guru.superAdmin) {
                <app-remove-record resource="instructors" [recordId]="guru.id" [name]="guru.fullName" (removed)="refreshData()"/>
              }
            </div>
            <p class="guru-bio">{{ guru.biography }}</p>

            <div class="guru-details-box">
              <div class="detail-row">
                <span class="detail-label">Specializations:</span>
                <div class="style-tags">
                  <span *ngFor="let s of guru.danceStyles" class="style-chip">{{ s }}</span>
                </div>
              </div>

              <div class="detail-row" *ngIf="guru.assignedBatchesCount != null">
                <span class="detail-label">Assigned Cohorts:</span>
                <strong class="batches-metric">{{ guru.assignedBatchesCount }} Active Batch(es)</strong>
              </div>
            </div>
          </div>
        </div>
      }
      <dialog #editor class="record-dialog" aria-labelledby="edit-heading" (cancel)="saving() && $event.preventDefault()">
        <form #editForm="ngForm" (ngSubmit)="saveEdit(editForm, editor)">
          <h2 id="edit-heading">Edit instructor profile</h2>
          <label>Full name<input name="fullName" ngModel required maxlength="150" autofocus></label>
          <label>Specialization<input name="specialization" ngModel required maxlength="255"></label>
          <label>Qualifications<input name="qualifications" ngModel required maxlength="255"></label>
          <label>Years of experience<input type="number" name="yearsOfExperience" ngModel min="0" max="100" step="1" required></label>
          <label class="wide">Biography<textarea name="biography" ngModel rows="4" maxlength="2000"></textarea></label>
          <label class="wide featured"><input type="checkbox" name="isPublicFeatured" ngModel>Feature on public website</label>
          @if (editError()) { <p class="wide" role="alert">{{ editError() }}</p> }
          <footer>
            <button class="btn btn-secondary" type="button" [disabled]="saving()" (click)="editor.close()">Cancel</button>
            <button class="btn btn-primary" type="submit" [disabled]="saving() || editForm.invalid || editForm.pristine">
              {{ saving() ? 'Saving...' : 'Save changes' }}
            </button>
          </footer>
        </form>
      </dialog>
    </div>
  `,
  styles: [`
    .mgmt-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header h1 {
      font-size: 1.85rem;
      color: #4a0e17;
    }

    .page-header .subtitle {
      color: #6b7280;
      font-size: 0.95rem;
    }

    .profile-actions { display: flex; align-items: center; gap: .75rem; flex-wrap: wrap; }
    .wide { grid-column: 1 / -1; }
    .record-dialog .featured { display: flex; align-items: center; gap: .5rem; }
    .record-dialog textarea {
      padding: .6rem; border: 1px solid #c6bcb9; border-radius: 6px;
      resize: vertical; font: inherit; min-width: 0;
    }
    .record-dialog [role="alert"] { color: #991b1b; }

    .access-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: .75rem 1rem; background: #f9f6ef; border-radius: .6rem;
      span { color: #6b534e; font-size: .8rem; }
      strong { display: block; color: #4a0e17; }
    }
    .access-switch {
      width: 3rem; height: 1.65rem; padding: .2rem; border: 0;
      border-radius: 2rem; background: #737780; cursor: pointer;
      &::after { content: ''; display: block; background: white; width: 1.25rem; height: 1.25rem; border-radius: 50%; }
      &[aria-checked="true"] { background: #4a0e17; }
      &[aria-checked="true"]::after { transform: translateX(1.35rem); }
      &:disabled { opacity: .55; cursor: not-allowed; }
      &:focus-visible { outline: 3px solid #d97706; outline-offset: 3px; }
    }

    .instructors-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .guru-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--color-border);
      padding: 1.5rem;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 1rem;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      .guru-top {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .emp-code {
          font-family: monospace;
          font-weight: 700;
          color: #d97706;
          font-size: 0.8rem;
        }
      }

      .guru-profile-header {
        display: flex;
        align-items: center;
        gap: 0.85rem;

        .guru-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #4a0e17;
          color: #fbbf24;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1rem;
          border: 2px solid #d97706;
        }

        .guru-names {
          display: flex;
          flex-direction: column;

          h3 {
            font-size: 1.15rem;
            color: #4a0e17;
          }

          .guru-contact {
            font-size: 0.775rem;
            color: #6b7280;
          }
        }
      }

      .guru-bio {
        font-size: 0.85rem;
        color: #4b5563;
        line-height: 1.5;
      }

      .guru-details-box {
        margin-top: auto;
        background: #fdfbf7;
        padding: 0.85rem;
        border-radius: 8px;
        border: 1px solid var(--color-border);
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        font-size: 0.8rem;

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;

          .detail-label {
            color: #6b7280;
          }

          .style-tags {
            display: flex;
            gap: 0.35rem;

            .style-chip {
              background: #fef3c7;
              color: #92400e;
              font-weight: 600;
              padding: 0.1rem 0.45rem;
              border-radius: 4px;
              font-size: 0.75rem;
            }
          }

          .batches-metric {
            color: #111827;
          }
        }
      }
    }
  `]
})
export class InstructorManagementComponent {
  readonly auth = inject(AdminAuthService);
  private readonly adminApi = inject(AdminApiService);

  readonly instructors = rxResource({ stream: () => this.adminApi.getInstructors() });

  readonly saving = signal(false);
  readonly message = signal('');

  private editingId?: number;
  readonly editError = signal('');

  openEdit(guru: InstructorAdminItem, form: NgForm, dialog: HTMLDialogElement) {
    if (!this.auth.isAcademyAdmin() || this.saving()) return;
    this.editingId = guru.id;
    this.editError.set('');
    form.resetForm(guru);
    dialog.showModal();
  }

  saveEdit(form: NgForm, dialog: HTMLDialogElement) {
    if (!this.auth.isAcademyAdmin() || !this.editingId || this.saving() || form.invalid || form.pristine) return;
    const profile = form.value;
    if (![profile.fullName, profile.specialization, profile.qualifications].every(value => value.trim())) {
      this.editError.set('Enter a name, specialization and qualifications.');
      return;
    }
    if (!Number.isInteger(profile.yearsOfExperience)) {
      this.editError.set('Enter experience in whole years.');
      return;
    }
    this.saving.set(true);
    this.editError.set('');
    this.adminApi.updateInstructor(this.editingId, profile).subscribe({
      next: () => {
        this.saving.set(false);
        dialog.close();
        this.message.set('Instructor profile updated.');
        this.refreshData();
      },
      error: e => {
        this.saving.set(false);
        this.editError.set(e.error?.detail || 'Could not save changes. Please try again.');
      }
    });
  }

  disabledReason(guru: InstructorAdminItem): string {
    if (this.auth.currentUser()?.instructorId === guru.id) return 'Another Super Admin must change your access.';
    if (guru.superAdmin) return '';
    if (guru.status !== 'ACTIVE') return 'Only active instructors can become Super Admins.';
    return guru.promotionAvailable ? '' : 'Both Super Admin positions are filled. Demote one before promoting another.';
  }

  toggleRole(guru: InstructorAdminItem) {
    if (!this.auth.isSuperAdmin() || this.saving() || this.disabledReason(guru)) return;
    const role = guru.superAdmin ? 'Admin' : 'Super Admin';
    if (!confirm('Change ' + guru.fullName + ' to ' + role + '? They will need to sign in again.')) return;
    this.saving.set(true);
    this.message.set('');
    this.adminApi.setInstructorRole(guru.id, !guru.superAdmin).subscribe({
      next: () => {
        this.message.set(guru.fullName + ' is now ' + role + '.');
        this.saving.set(false);
        this.refreshData();
      },
      error: e => {
        this.saving.set(false);
        this.message.set(e.error?.detail || 'Could not change instructor access. Please retry.');
        this.refreshData();
      }
    });
  }

  refreshData(): void {
    this.instructors.reload();
  }

  getInitials(name: string): string {
    return name
      .replace(/^(Guru|Pandit|Smt\.|Shri)\s+/i, '')
      .split(' ')
      .map(p => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
