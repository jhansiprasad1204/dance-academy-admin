import { academyDate, academyInstant } from '../../core/academy-clock';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ClassSessionAdminItem, BatchAdminItem, BulkGenerateSessionsRequest } from '../../core/models/admin.models';

@Component({
  selector: 'app-timetable-sessions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Class Sessions & Studio Timetable</h1>
          <p class="subtitle">Module 6 — Studio Schedule, Clash Prevention & Bulk Generation Desk</p>
        </div>
        <button class="btn btn-primary" (click)="openBulkModal(true)">+ Schedule one class</button>
        <button class="btn btn-primary" (click)="openBulkModal()">
          ⚡ Bulk Generate Recurring Sessions
        </button>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <!-- Filter Bar -->
      <div class="filter-card">
        <div class="filter-group">
          <label for="statusFilter">Status Filter:</label>
          <select id="statusFilter" #filter (change)="status = filter.value">
            <option value="ALL">All Session Statuses</option>
            <option value="SCHEDULED">Scheduled Only</option>
            <option value="RESCHEDULED">Rescheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      <!-- Sessions Table -->
      <div class="table-card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Class Cohort & Style</th>
                <th>Assigned Guru</th>
                <th>Studio Venue</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filteredSessions" [class.row-rescheduled]="s.status === 'RESCHEDULED'" [class.row-cancelled]="s.status === 'CANCELLED'">
                <td class="cell-datetime">
                  <strong>{{ s.sessionDate | date:'mediumDate' }}</strong>
                  <span class="time-sub">{{ s.startTime }} – {{ s.endTime }}</span>
                </td>
                <td class="cell-class">
                  <span class="style-tag">{{ s.danceStyle }}</span>
                  <strong class="class-name">{{ s.className }}</strong>
                </td>
                <td>{{ s.instructorName }}</td>
                <td>
                  <span class="venue-badge">{{ s.venue }}</span>
                </td>
                <td>
                  <span
                    class="badge"
                    [class.badge-info]="s.status === 'SCHEDULED'"
                    [class.badge-warning]="s.status === 'RESCHEDULED'"
                    [class.badge-danger]="s.status === 'CANCELLED'"
                  >
                    {{ s.status }}
                  </span>
                </td>
                <td><button class="btn btn-secondary btn-sm" *ngIf="editable(s)" (click)="openBulkModal(true, s)">Edit</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bulk Generation Modal -->
      <div *ngIf="showBulkModal" class="modal-backdrop" (click)="closeBulkModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button class="modal-close-btn" (click)="closeBulkModal()">&times;</button>
          <div class="modal-header">
            <h3>{{ editing ? 'Edit upcoming session' : single ? 'Schedule one class' : 'Bulk Generate Class Sessions' }}</h3>
            <p *ngIf="!single" class="modal-sub">Populate recurring weekly session slots automatically across an academic term.</p>
          </div>

          <form [formGroup]="bulkForm" (ngSubmit)="onBulkGenerate()" class="modal-form">
            <div class="form-group">
              <label for="classId">Select Target Class Batch *</label>
              <select id="classId" formControlName="classId">
                <option [ngValue]="null">-- Choose Class Batch --</option>
                <option *ngFor="let b of batches" [ngValue]="b.id">
                  {{ b.name }} ({{ b.danceStyleName }} &bull; {{ b.schedule }})
                </option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="startDate">{{ single ? 'Session date' : 'Term start date' }} *</label>
                <input id="startDate" type="date" formControlName="startDate" />
              </div>
              <div *ngIf="!single" class="form-group">
                <label for="endDate">Term End Date *</label>
                <input id="endDate" type="date" formControlName="endDate" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="startTime">Session Start Time (IST) *</label>
                <input id="startTime" type="time" formControlName="startTime" />
              </div>
              <div class="form-group">
                <label for="endTime">Session End Time (IST) *</label>
                <input id="endTime" type="time" formControlName="endTime" />
              </div>
            </div>

            <div class="form-group">
              <label for="venue">Studio Venue / Hall</label>
              <input id="venue" type="text" formControlName="venue" placeholder="e.g. Studio A - Nataraja Hall" />
            </div>

            <p role="alert" *ngIf="bulkForm.hasError('interval')">Check the date range and make sure the end time follows the start time.</p>
            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="bulkForm.invalid || generating">
                <span *ngIf="!generating">{{ single ? 'Save session' : 'Generate Schedule' }}</span>
                <span *ngIf="generating">Generating Slots...</span>
              </button>
              <button type="button" class="btn btn-secondary" (click)="closeBulkModal()">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mgmt-container { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; h1 { font-size: 1.85rem; color: #4a0e17; } .subtitle { color: #6b7280; font-size: 0.95rem; } }
    .alert-box { padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.9rem; background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .filter-card { background: #fff; padding: 0.85rem 1.25rem; border-radius: 10px; border: 1px solid var(--color-border); display: flex; gap: 1rem; .filter-group { display: flex; align-items: center; gap: 0.5rem; label { font-size: 0.825rem; font-weight: 600; } select { padding: 0.45rem 0.75rem; border-radius: 6px; border: 1px solid var(--color-border-dark); font-size: 0.85rem; } } }
    .table-card { background: #fff; border-radius: 10px; border: 1px solid var(--color-border); overflow: hidden; box-shadow: var(--shadow-sm); }
    .table-responsive { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem;
      th { background: #f7f3ea; color: #4a0e17; text-align: left; padding: 0.85rem 1rem; font-weight: 700; border-bottom: 2px solid var(--color-border); white-space: nowrap; }
      td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
      tr:hover td { background-color: #fdfbf7; }
      .cell-datetime { display: flex; flex-direction: column; .time-sub { font-size: 0.75rem; color: #6b7280; } }
      .cell-class { display: flex; flex-direction: column; .style-tag { font-size: 0.7rem; font-weight: 700; color: #d97706; text-transform: uppercase; } .class-name { color: #111827; } }
      .venue-badge { background: #fef3c7; color: #92400e; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.775rem; font-weight: 600; }
      .row-rescheduled { background-color: #fffbeb; }
      .row-cancelled { background-color: #fef2f2; }
    }
    .modal-form { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;
      .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
      .form-group { display: flex; flex-direction: column; gap: 0.35rem; label { font-size: 0.825rem; font-weight: 600; } input, select { padding: 0.6rem 0.75rem; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.9rem; } }
      .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    }
  `]
})
export class TimetableSessionsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);

  sessions: ClassSessionAdminItem[] = [];
  status = 'ALL';

  get filteredSessions(): ClassSessionAdminItem[] {
    return this.status === 'ALL' ? this.sessions : this.sessions.filter(s => s.status === this.status);
  }

  batches: BatchAdminItem[] = [];

  showBulkModal = false;
  generating = false;
  notification = '';

  bulkForm: FormGroup = this.fb.group({
    classId: [null, [Validators.required]],
    startDate: [academyDate(), [Validators.required]],
    endDate: [academyDate(28), [Validators.required]],
    startTime: ['06:30', [Validators.required]],
    endTime: ['08:00', [Validators.required]],
    venue: ['', [Validators.required, Validators.maxLength(100)]]
  });

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.adminApi.getSessions().subscribe({
      next: (data) => {
        this.cdr.markForCheck();
        this.sessions = data;
      }
    });
  }

  single = false;
  editing?: ClassSessionAdminItem;

  editable(row: ClassSessionAdminItem) {
    return row.status === 'SCHEDULED' && Date.parse(academyInstant(row.sessionDate + 'T' + row.startTime)) > Date.now();
  }

  openBulkModal(single = false, editing?: ClassSessionAdminItem): void {
    this.single = single;
    this.editing = editing;
    if (editing) this.bulkForm.controls['classId'].disable();
    else this.bulkForm.controls['classId'].enable();
    this.adminApi.getBatches().subscribe({
      next: (b) => {
        this.cdr.markForCheck();
        this.batches = b;
      }
    });
    const now = Date.now();
    this.bulkForm.reset({
      classId: editing?.classId ?? null, startDate: editing?.sessionDate ?? academyDate(0, now),
      endDate: academyDate(28, now), startTime: editing?.startTime.slice(0,5) ?? '06:30',
      endTime: editing?.endTime.slice(0,5) ?? '08:00', venue: editing?.venue ?? ''
    });
    this.showBulkModal = true;
  }

  closeBulkModal(): void {
    if (!this.generating) this.showBulkModal = false;
  }

  onBulkGenerate(): void {
    if (this.generating || this.bulkForm.invalid) return;

    const val = this.bulkForm.getRawValue();
    if ((!this.single && val.startDate > val.endDate) || val.startTime >= val.endTime) {
      this.bulkForm.setErrors({ interval: true });
      return;
    }
    this.generating = true;
    if (this.single) {
      const {classId, startTime, endTime, venue} = val;
      this.adminApi.saveSession({classId, startTime, endTime, venue, sessionDate: val.startDate}, this.editing?.id).subscribe({
        next: () => {
          this.generating = false;
          this.notification = this.editing ? 'Session updated.' : 'Session scheduled.';
          this.closeBulkModal();
          this.refreshData();
          this.cdr.markForCheck();
        },
        error: () => { this.generating = false; this.cdr.markForCheck(); }
      });
      return;
    }
    const req: BulkGenerateSessionsRequest = {
      classId: val.classId,
      startDate: val.startDate,
      endDate: val.endDate,
      daysOfWeek: ['MONDAY', 'WEDNESDAY', 'FRIDAY'],
      startTime: val.startTime,
      endTime: val.endTime,
      venue: val.venue
    };

    this.adminApi.bulkGenerateSessions(req).subscribe({
      next: (generated) => {
        this.cdr.markForCheck();
        this.generating = false;
        this.refreshData();
        this.notification = `Successfully generated ${generated.length} recurring class sessions.`;
        this.closeBulkModal();
        setTimeout(() => { this.notification = ''; this.cdr.markForCheck(); }, 4000);
      },
      error: () => {
        this.cdr.markForCheck();
        this.generating = false;
      }
    });
  }
}
