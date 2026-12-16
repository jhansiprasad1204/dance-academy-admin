import { AcademyClock, academyInstant } from '../../core/academy-clock';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ClassSessionAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-my-sessions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <div class="faculty-tag-row">
            <h1>My Teaching Schedule & Sessions</h1>
            <span class="badge badge-guru">Faculty Desk</span>
          </div>
          <p class="subtitle">Instructor-scoped master timetable — Review upcoming class slots and launch session roll sheets</p>
        </div>
        <button class="btn btn-outline" (click)="loadMySessions()">
          🔄 Refresh Schedule
        </button>
      </div>

      <!-- Quick Filter Bar -->
      <div class="filter-card">
        <div class="filter-controls">
          <button
            class="tab-btn"
            [class.active]="activeFilter === 'ALL'"
            (click)="setFilter('ALL')"
          >
            All Sessions ({{ sessions.length }})
          </button>
          <button
            class="tab-btn"
            [class.active]="activeFilter === 'TODAY'"
            (click)="setFilter('TODAY')"
          >
            Today's Sessions
          </button>
          <button
            class="tab-btn"
            [class.active]="activeFilter === 'UPCOMING'"
            (click)="setFilter('UPCOMING')"
          >
            Upcoming
          </button>
        </div>
        <div class="shortcut-tip">
          <span>💡 Tap <strong>"Mark Roll Sheet"</strong> on any scheduled session to record student attendance.</span>
        </div>
      </div>

      <div *ngIf="loading" class="empty-state">
        <div class="spinner"></div>
        <p>Loading your teaching schedule...</p>
      </div>

      <div *ngIf="!loading && filteredSessions.length === 0" class="empty-state">
        <p>No teaching sessions found for the selected view.</p>
      </div>

      <div *ngIf="!loading && filteredSessions.length > 0" class="table-card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date & Slot</th>
                <th>Batch / Cohort</th>
                <th>Dance Style</th>
                <th>Studio Location</th>
                <th>Session Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filteredSessions">
                <td class="session-date-col">
                  <div class="date-badge">
                    <span class="cal-day">{{ s.sessionDate | date:'dd' }}</span>
                    <span class="cal-month">{{ s.sessionDate | date:'MMM yyyy' }}</span>
                  </div>
                  <div class="time-range">
                    {{ s.startTime }} &ndash; {{ s.endTime }}
                  </div>
                </td>
                <td>
                  <strong class="batch-title">{{ s.className }}</strong>
                  <span class="session-id">Session #{{ s.id }}</span>
                </td>
                <td>
                  <span class="style-tag">{{ s.danceStyle }}</span>
                </td>
                <td>
                  <span class="room-pill">🏛️ {{ s.venue }}</span>
                </td>
                <td>
                  <span
                    class="badge"
                    [class.badge-active]="s.status === 'SCHEDULED'"
                    [class.badge-warning]="s.status === 'RESCHEDULED'"
                    [class.badge-danger]="s.status === 'CANCELLED'"
                  >
                    {{ s.status }}
                  </span>
                </td>
                <td>
                  <button
                    class="btn-mark"
                    (click)="openMarkingSheet(s)"
                    [disabled]="s.status === 'CANCELLED'"
                  >
                    📝 Mark Roll Sheet
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .faculty-tag-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .badge-guru {
      background: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
      font-size: 0.75rem;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-weight: 700;
    }
    .filter-card {
      background: #fff;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .filter-controls {
      display: flex;
      gap: 0.5rem;
    }
    .tab-btn {
      padding: 0.45rem 1rem;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: #fdfbf7;
      color: #4b5563;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      &.active {
        background: #4a0e17;
        color: #fff;
        border-color: #4a0e17;
      }
      &:hover:not(.active) {
        background: #f3f4f6;
      }
    }
    .shortcut-tip {
      font-size: 0.82rem;
      color: #6b7280;
    }
    .session-date-col {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .date-badge {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: #fdfbf7;
      border: 1px solid #d97706;
      border-radius: 6px;
      padding: 0.25rem 0.5rem;
      min-width: 54px;
    }
    .cal-day {
      font-size: 1.1rem;
      font-weight: 700;
      color: #4a0e17;
      line-height: 1;
    }
    .cal-month {
      font-size: 0.65rem;
      text-transform: uppercase;
      color: #b45309;
      font-weight: 600;
    }
    .time-range {
      font-family: monospace;
      font-size: 0.88rem;
      color: #111827;
      font-weight: 600;
    }
    .batch-title {
      display: block;
      color: #111827;
      font-size: 0.95rem;
    }
    .session-id {
      display: block;
      font-size: 0.75rem;
      color: #9ca3af;
    }
    .style-tag {
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fde68a;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .room-pill {
      font-size: 0.82rem;
      color: #374151;
      font-weight: 500;
    }
    .badge-warning {
      background: #fef3c7;
      color: #b45309;
      border: 1px solid #fde68a;
    }
    .btn-mark {
      background: #4a0e17;
      color: #fff;
      border: none;
      padding: 0.4rem 0.85rem;
      border-radius: 4px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      &:hover:not(:disabled) {
        background: #6a1824;
      }
      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
    .empty-state {
      padding: 3rem;
      text-align: center;
      color: #6b7280;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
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
export class MySessionsInstructorComponent implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly clock = inject(AcademyClock);
  private adminApi = inject(AdminApiService);
  private router = inject(Router);

  sessions: ClassSessionAdminItem[] = [];
  activeFilter: 'ALL' | 'TODAY' | 'UPCOMING' = 'ALL';
  loading = false;

  ngOnInit(): void {
    this.loadMySessions();
  }

  loadMySessions(): void {
    this.loading = true;
    this.adminApi.getMySessions().subscribe({
      next: (res) => {
        this.changeDetector.markForCheck();
        this.sessions = res;
        this.loading = false;
      },
      error: () => {
        this.changeDetector.markForCheck();
        this.loading = false;
      }
    });
  }

  setFilter(filter: 'ALL' | 'TODAY' | 'UPCOMING'): void {
    this.activeFilter = filter;
  }

  get filteredSessions(): ClassSessionAdminItem[] {
    const todayStr = this.clock.today();
    if (this.activeFilter === 'TODAY') {
      return this.sessions.filter(s => s.sessionDate === todayStr);
    }
    if (this.activeFilter === 'UPCOMING') {
      return this.sessions.filter(s =>
        (s.status === 'SCHEDULED' || s.status === 'RESCHEDULED') &&
        Date.parse(academyInstant(s.sessionDate + 'T' + s.startTime)) > this.clock.now()
      );
    }
    return this.sessions;
  }

  openMarkingSheet(session: ClassSessionAdminItem): void {
    // Navigate directly to Module 7 Attendance Roll Sheet
    this.router.navigate(['/attendance-marking']);
  }
}
