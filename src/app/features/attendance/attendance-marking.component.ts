import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminAuthService } from '../../core/auth/admin-auth.service';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ClassSessionAdminItem, SessionRosterStudent, BulkMarkAttendanceRequest } from '../../core/models/admin.models';

@Component({
  selector: 'app-attendance-marking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Session Attendance Marking Desk</h1>
          <p class="subtitle">Module 7 — Live Class Session Roll Sheet & Duplicate-Proof Upsert</p>
        </div>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <!-- Session Selection Bar -->
      <div class="session-picker-card">
        <div class="picker-group">
          <label for="sessionPicker">Choose Class Session *</label>
          <select id="sessionPicker" [(ngModel)]="selectedSessionId" (change)="onSessionChange()">
            <option [ngValue]="null">-- Select a Scheduled Session --</option>
            <option *ngFor="let s of scheduledSessions" [ngValue]="s.id">
              {{ s.sessionDate }} &bull; {{ s.startTime }}-{{ s.endTime }} &bull; {{ s.className }} ({{ s.venue }})
            </option>
          </select>
        </div>

        <div class="quick-roster-actions" *ngIf="roster.length">
          <button class="btn btn-secondary btn-sm" (click)="markAll('PRESENT')">
            ✓ Mark All Present
          </button>
          <button class="btn btn-primary btn-sm" (click)="saveAttendance()" [disabled]="saving">
            <span *ngIf="!saving">💾 Save Roll Sheet</span>
            <span *ngIf="saving">Saving...</span>
          </button>
        </div>
      </div>

      <!-- Active Session Information Badge -->
      <div *ngIf="activeSession" class="active-session-banner">
        <div class="banner-col">
          <span class="banner-lbl">Class Cohort:</span>
          <strong>{{ activeSession.className }}</strong>
        </div>
        <div class="banner-col">
          <span class="banner-lbl">Guru:</span>
          <span>{{ activeSession.instructorName }}</span>
        </div>
        <div class="banner-col">
          <span class="banner-lbl">Studio:</span>
          <span>{{ activeSession.venue }}</span>
        </div>
        <div class="banner-col">
          <span class="banner-lbl">Date & Time:</span>
          <span>{{ activeSession.sessionDate }} ({{ activeSession.startTime }}–{{ activeSession.endTime }})</span>
        </div>
      </div>

      <!-- Roster Table -->
      <div class="table-card" *ngIf="roster.length">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Full Name</th>
                <th>Mark Status</th>
                <th>Guru Remarks / Correction Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of roster">
                <td>
                  <strong class="id-tag">{{ s.studentNumber }}</strong>
                </td>
                <td class="student-name">{{ s.fullName }}</td>
                <td class="cell-status-btns">
                  <div class="status-btn-group">
                    <button
                      type="button"
                      class="btn-status present"
                      [class.active]="s.status === 'PRESENT'"
                      (click)="setStatus(s, 'PRESENT')"
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      class="btn-status late"
                      [class.active]="s.status === 'LATE'"
                      (click)="setStatus(s, 'LATE')"
                    >
                      Late
                    </button>
                    <button
                      type="button"
                      class="btn-status excused"
                      [class.active]="s.status === 'EXCUSED'"
                      (click)="setStatus(s, 'EXCUSED')"
                    >
                      Excused
                    </button>
                    <button
                      type="button"
                      class="btn-status absent"
                      [class.active]="s.status === 'ABSENT'"
                      (click)="setStatus(s, 'ABSENT')"
                    >
                      Absent
                    </button>
                  </div>
                </td>
                <td class="cell-remarks">
                  <input
                    type="text"
                    [(ngModel)]="s.remarks" (ngModelChange)="edited = true"
                    placeholder="e.g. Needs correction on Aramandi posture"
                    class="remarks-input"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div *ngIf="!selectedSessionId" class="empty-state">
        <p>Please select a scheduled session above to open its student roll sheet.</p>
      </div>
    </div>
  `,
  styles: [`
    .mgmt-container { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header h1 { font-size: 1.85rem; color: #4a0e17; }
    .page-header .subtitle { color: #6b7280; font-size: 0.95rem; }
    .alert-box { padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.9rem; background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .session-picker-card {
      background: #ffffff;
      padding: 1.25rem;
      border-radius: 10px;
      border: 1px solid var(--color-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;

      .picker-group {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        flex: 1;
        min-width: 300px;

        label { font-size: 0.85rem; font-weight: 600; color: #374151; }
        select { padding: 0.6rem 0.85rem; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.9rem; }
      }

      .quick-roster-actions {
        display: flex;
        gap: 0.75rem;
      }
    }
    .active-session-banner {
      background: #fdfbf7;
      border: 1px solid #d97706;
      border-radius: 8px;
      padding: 0.85rem 1.25rem;
      display: flex;
      gap: 2rem;
      flex-wrap: wrap;

      .banner-col {
        display: flex;
        flex-direction: column;
        font-size: 0.85rem;
        .banner-lbl { font-size: 0.75rem; color: #6b7280; text-transform: uppercase; }
      }
    }
    .table-card { background: #fff; border-radius: 10px; border: 1px solid var(--color-border); overflow: hidden; box-shadow: var(--shadow-sm); }
    .table-responsive { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem;
      th { background: #f7f3ea; color: #4a0e17; text-align: left; padding: 0.85rem 1rem; font-weight: 700; border-bottom: 2px solid var(--color-border); white-space: nowrap; }
      td { padding: 0.75rem 1rem; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
      tr:hover td { background-color: #fdfbf7; }
      .id-tag { font-family: monospace; color: #d97706; }
      .student-name { font-weight: 600; color: #111827; }
      .cell-status-btns { white-space: nowrap; }
      .status-btn-group {
        display: inline-flex;
        border-radius: 6px;
        overflow: hidden;
        border: 1px solid #d1d5db;

        .btn-status {
          border: none;
          background: #ffffff;
          padding: 0.35rem 0.65rem;
          font-size: 0.775rem;
          font-weight: 600;
          cursor: pointer;
          border-right: 1px solid #e5e7eb;

          &:last-child { border-right: none; }
          &:hover { background: #f9fafb; }

          &.present.active { background: #166534; color: #ffffff; }
          &.late.active { background: #b45309; color: #ffffff; }
          &.excused.active { background: #0369a1; color: #ffffff; }
          &.absent.active { background: #dc2626; color: #ffffff; }
        }
      }
      .remarks-input {
        width: 100%;
        padding: 0.35rem 0.65rem;
        border-radius: 6px;
        border: 1px solid #e5e7eb;
        font-size: 0.825rem;
      }
    }
    .empty-state { padding: 3rem; text-align: center; background: #ffffff; border-radius: 10px; border: 1px dashed var(--color-border); color: #6b7280; }
  `]
})
export class AttendanceMarkingComponent implements OnInit {
  private auth = inject(AdminAuthService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);

  scheduledSessions: ClassSessionAdminItem[] = [];
  selectedSessionId: number | null = null;
  activeSession: ClassSessionAdminItem | null = null;
  roster: SessionRosterStudent[] = [];
  saving = false;
  edited = false;
  notification = '';

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    if (this.saving || (this.edited && !confirm('Discard unsaved attendance edits?'))) return;
    if (this.selectedSessionId) {
      this.onSessionChange();
      return;
    }
    const sessions = this.auth.isAcademyAdmin() ? this.adminApi.getSessions() : this.adminApi.getMySessions();
    sessions.subscribe({
      next: (sessions) => {
        this.changeDetector.markForCheck();
        this.scheduledSessions = sessions;
        if (sessions.length > 0) {
          this.selectedSessionId = sessions[0].id;
          this.onSessionChange();
        }
      }
    });
  }

  onSessionChange(): void {
    if (!this.selectedSessionId) return;

    this.adminApi.getSessionRoster(this.selectedSessionId).subscribe({
      next: (data) => {
        this.changeDetector.markForCheck();
        this.activeSession = data.session;
        this.edited = false;
        this.roster = data.roster;
      }
    });
  }

  setStatus(student: SessionRosterStudent, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'): void {
    this.edited = true;
    student.status = status;
  }

  markAll(status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'): void {
    this.edited = true;
    for (const student of this.roster) {
      student.status = status;
    }
  }

  saveAttendance(): void {
    if (!this.selectedSessionId) return;

    this.saving = true;
    const req: BulkMarkAttendanceRequest = {
      records: this.roster.map(r => ({
        studentId: r.studentId,
        status: r.status || 'PRESENT',
        remarks: r.remarks
      }))
    };

    this.adminApi.bulkMarkAttendance(this.selectedSessionId, req).subscribe({
      next: () => {
        this.changeDetector.markForCheck();
        this.saving = false;
        this.edited = false;
        this.notification = `Attendance successfully recorded for ${this.roster.length} students. Duplicate records prevented via upsert.`;
        setTimeout(() => this.notification = '', 4000);
      },
      error: () => {
        this.changeDetector.markForCheck();
        this.saving = false;
      }
    });
  }
}
