import { rxResource } from '@angular/core/rxjs-interop';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../core/services/admin-api.service';

@Component({
  selector: 'app-instructor-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Faculty & Gurus Roster</h1>
          <p class="subtitle">Module 3 — Classical Gurus, Specialization Styles, Profiles & Cohort Assignments</p>
        </div>
      </div>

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
                <span class="guru-contact">{{ guru.email }} &bull; {{ guru.phone }}</span>
              </div>
            </div>

            <p class="guru-bio">{{ guru.bio }}</p>

            <div class="guru-details-box">
              <div class="detail-row">
                <span class="detail-label">Specializations:</span>
                <div class="style-tags">
                  <span *ngFor="let s of guru.danceStyles" class="style-chip">{{ s }}</span>
                </div>
              </div>

              <div class="detail-row">
                <span class="detail-label">Assigned Cohorts:</span>
                <strong class="batches-metric">{{ guru.assignedBatchesCount }} Active Batch(es)</strong>
              </div>
            </div>
          </div>
        </div>
      }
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
  private readonly adminApi = inject(AdminApiService);

  readonly instructors = rxResource({ stream: () => this.adminApi.getInstructors() });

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
