import { AcademyClock } from '../../core/academy-clock';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, merge, of, Subject, switchMap } from 'rxjs';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AdminAuthService } from '../../core/auth/admin-auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dash-container">
      <div class="dash-header">
        <div>
          <h1>Academy Operations Dashboard</h1>
          <p class="subtitle">Real-time institutional metrics, daily schedules & operational desks</p>
        </div>
        <div class="role-pill-indicator">
          <span>Logged in as: <strong>{{ authService.currentUser()?.fullName }}</strong></span>
        </div>
      </div>

      <p *ngIf="metrics() === null" role="alert">Could not load the dashboard. Please try again.</p>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Students</span>
            <span class="kpi-icon">👥</span>
          </div>
          <div class="kpi-num">{{ metrics()?.activeStudents ?? '-' }}</div>
          <a routerLink="/students" class="kpi-link">Manage Directory &rarr;</a>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Class Batches</span>
            <span class="kpi-icon">🩰</span>
          </div>
          <div class="kpi-num">{{ metrics()?.totalClasses ?? '-' }}</div>
          <a routerLink="/batches" class="kpi-link">View Cohorts &rarr;</a>
        </div>

        <div class="kpi-card highlight">
          <div class="kpi-top">
            <span class="kpi-label">Today's Sessions</span>
            <span class="kpi-icon">🗓️</span>
          </div>
          <div class="kpi-num">{{ metrics()?.sessionsToday ?? '-' }}</div>
          <a routerLink="/sessions" class="kpi-link">Live Studio Timetable &rarr;</a>
        </div>

        <div class="kpi-card" [class.alert]="(metrics()?.pendingEnquiries ?? 0) > 0">
          <div class="kpi-top">
            <span class="kpi-label">Pending Enquiries</span>
            <span class="kpi-icon">📬</span>
          </div>
          <div class="kpi-num">{{ metrics()?.pendingEnquiries ?? '-' }}</div>
          <a routerLink="/enquiries-desk" class="kpi-link">Admissions Desk &rarr;</a>
        </div>

        <div class="kpi-card" [class.alert]="(metrics()?.pendingReviews ?? 0) > 0">
          <div class="kpi-top">
            <span class="kpi-label">Reviews Pending Moderation</span>
            <span class="kpi-icon">⭐</span>
          </div>
          <div class="kpi-num">{{ metrics()?.pendingReviews ?? '-' }}</div>
          <a routerLink="/reviews-moderation" class="kpi-link">Moderate Reviews &rarr;</a>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Faculty</span>
            <span class="kpi-icon">👨‍🏫</span>
          </div>
          <div class="kpi-num">{{ metrics()?.totalInstructors ?? '-' }}</div>
          <a routerLink="/instructors" class="kpi-link">Guru Profiles &rarr;</a>
        </div>
      </div>

      <!-- Quick Operational Action Shortcuts -->
      <div class="actions-section">
        <h3>Administrative Quick Actions</h3>
        <div class="actions-grid">
          <a routerLink="/students" class="action-tile">
            <span class="tile-icon">➕</span>
            <div class="tile-text">
              <strong>Batch Enrollment Desk</strong>
              <span>Enroll students into beginner or advanced cohorts</span>
            </div>
          </a>

          <a routerLink="/attendance-marking" class="action-tile">
            <span class="tile-icon">📝</span>
            <div class="tile-text">
              <strong>Mark Today's Attendance</strong>
              <span>Open digital roll sheet for active sessions</span>
            </div>
          </a>

          <a routerLink="/sessions" class="action-tile">
            <span class="tile-icon">⚡</span>
            <div class="tile-text">
              <strong>Bulk Session Generator</strong>
              <span>Auto-populate recurring studio schedules</span>
            </div>
          </a>

          <a routerLink="/certificates-admin" class="action-tile">
            <span class="tile-icon">📜</span>
            <div class="tile-text">
              <strong>Issue New Certificate</strong>
              <span>Confer verified digital diplomas to graduated students</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dash-container {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }

    .dash-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1rem;

      h1 {
        font-size: 1.85rem;
        color: #4a0e17;
      }

      .subtitle {
        color: #6b7280;
        font-size: 0.95rem;
      }

      .role-pill-indicator {
        font-size: 0.85rem;
        color: #4b5563;
        background: #ffffff;
        border: 1px solid var(--color-border);
        padding: 0.35rem 0.85rem;
        border-radius: 9999px;
      }
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 1.25rem;
    }

    .kpi-card {
      background: #ffffff;
      padding: 1.25rem;
      border-radius: 10px;
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      .kpi-top {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .kpi-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: #6b7280;
          text-transform: uppercase;
        }

        .kpi-icon {
          font-size: 1.25rem;
        }
      }

      .kpi-num {
        font-family: 'Cinzel', Georgia, serif;
        font-size: 1.85rem;
        font-weight: 700;
        color: #4a0e17;
      }

      .kpi-link {
        font-size: 0.8rem;
        font-weight: 600;
        color: #d97706;
        margin-top: auto;
      }

      &.highlight {
        background: #fdfbf7;
        border-color: #d97706;
      }

      &.alert {
        border-color: #fca5a5;
        background: #fffafa;

        .kpi-num {
          color: #dc2626;
        }
      }
    }

    .actions-section {
      display: flex;
      flex-direction: column;
      gap: 1rem;

      h3 {
        font-size: 1.2rem;
        color: #4a0e17;
      }

      .actions-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 1rem;
      }

      .action-tile {
        display: flex;
        align-items: center;
        gap: 1rem;
        background: #ffffff;
        padding: 1.25rem;
        border-radius: 10px;
        border: 1px solid var(--color-border);
        transition: transform 0.2s, border-color 0.2s;

        &:hover {
          transform: translateY(-2px);
          border-color: #d97706;
          box-shadow: var(--shadow-md);
        }

        .tile-icon {
          font-size: 1.75rem;
        }

        .tile-text {
          display: flex;
          flex-direction: column;

          strong {
            font-size: 0.95rem;
            color: #4a0e17;
          }

          span {
            font-size: 0.785rem;
            color: #6b7280;
          }
        }
      }
    }
  `]
})
export class AdminDashboardComponent {
  readonly clock = inject(AcademyClock);
  private readonly refresh = new Subject<void>();
  private readonly reload = merge(toObservable(this.clock.today), this.refresh);
  readonly authService = inject(AdminAuthService);
  private readonly api = inject(AdminApiService);
  readonly metrics = toSignal(this.reload.pipe(switchMap(() =>
    this.api.getDashboardMetrics().pipe(catchError(() => of(null)))
  )));

  refreshData(): void {
    this.refresh.next();
  }
}
