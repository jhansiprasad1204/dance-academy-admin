import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { StudentAdminItem, BatchAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-student-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Student Directory & Admissions</h1>
          <p class="subtitle">Module 2 — Search, Filter, Status Management & Cohort Enrollment Desk</p>
        </div>
      </div>

      <div *ngIf="notification()" class="alert-box success" role="status">
        {{ notification() }}
      </div>

      <!-- Search & Filters Bar -->
      <div class="search-filter-card">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            type="text"
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            placeholder="Search by student name, ID number, or email..."
          />
        </div>

        <div class="filter-box">
          <label for="statusSelect">Account Status:</label>
          <select id="statusSelect" [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)">
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      <!-- Students Table -->
      <div class="table-card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Full Name & Contact</th>
                <th>Enrolled Batches</th>
                <th>Attendance %</th>
                <th>Status</th>
                <th>Enrollment Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (student of filteredStudents(); track student.id) {
                <tr>
                  <td>
                    <strong class="id-badge">{{ student.studentNumber }}</strong>
                  </td>
                  <td class="cell-student-info">
                    <span class="student-name">{{ student.fullName }}</span>
                    <span class="student-contact">{{ student.email }} &bull; {{ student.phone }}</span>
                  </td>
                  <td>
                    <span class="batches-count">{{ student.enrolledBatchesCount }} Cohort(s)</span>
                  </td>
                  <td>
                    <strong [class.text-danger]="student.attendancePercentage < 80" [class.text-success]="student.attendancePercentage >= 80">
                      {{ student.attendancePercentage }}%
                    </strong>
                  </td>
                  <td>
                    <span
                      class="badge"
                      [class.badge-active]="student.status === 'ACTIVE'"
                      [class.badge-danger]="student.status === 'SUSPENDED'"
                      [class.badge-warning]="student.status === 'INACTIVE'"
                    >
                      {{ student.status }}
                    </span>
                  </td>
                  <td>{{ student.enrollmentDate | date:'mediumDate' }}</td>
                  <td class="cell-actions">
                    <button class="btn btn-secondary btn-sm" (click)="openEnrollModal(student)">
                      ➕ Enroll in Batch
                    </button>
                    <button
                      class="btn btn-sm"
                      [class.btn-danger]="student.status === 'ACTIVE'"
                      [class.btn-success]="student.status !== 'ACTIVE'"
                      (click)="toggleStatus(student)"
                    >
                      {{ student.status === 'ACTIVE' ? 'Suspend' : 'Activate' }}
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="empty-cell">
                    @if (loadFailed()) {
                      <span role="alert">Unable to load students.</span>
                      <button class="btn btn-secondary btn-sm" (click)="refreshData()">Retry</button>
                    } @else if (students() === null) {
                      <span role="status">Loading students…</span>
                    } @else if (!students()?.length) {
                      No students found.
                    } @else {
                      No students found matching your criteria.
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Enroll in Batch Modal -->
      <div *ngIf="selectedStudentForEnroll() as selected" class="modal-backdrop" (click)="closeEnrollModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button class="modal-close-btn" (click)="closeEnrollModal()">&times;</button>
          <div class="modal-header">
            <h3>Enroll Student into Class Cohort</h3>
            <p class="modal-sub">Student: <strong>{{ selected.fullName }}</strong> ({{ selected.studentNumber }})</p>
          </div>

          <div class="modal-body">
            <div class="form-group">
              <label for="batchSelect">Select Active Batch *</label>
              @if (availableBatches(); as batches) {
                <select id="batchSelect" [(ngModel)]="selectedBatchId" [disabled]="!batches.length">
                  <option [ngValue]="null">{{ batches.length ? '-- Choose Cohort Batch --' : 'No batches available' }}</option>
                  <option *ngFor="let b of batches" [ngValue]="b.id">
                    {{ b.name }} ({{ b.danceStyleName }} &bull; {{ b.instructorName }} &bull; {{ b.schedule }})
                  </option>
                </select>
              } @else if (availableBatches() === null) {
                <span role="status">Loading batches…</span>
              } @else {
                <span role="alert">Unable to load batches.</span>
                <button class="btn btn-secondary btn-sm" (click)="loadBatches()">Retry</button>
              }
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-primary" (click)="confirmEnrollment()" [disabled]="!selectedBatchId">
              Confirm Batch Enrollment
            </button>
            <button class="btn btn-secondary" (click)="closeEnrollModal()">
              Cancel
            </button>
          </div>
        </div>
      </div>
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

    .alert-box {
      padding: 0.85rem 1rem;
      border-radius: 8px;
      font-size: 0.9rem;
      background: #dcfce7;
      color: #166534;
      border: 1px solid #86efac;
    }

    .search-filter-card {
      background: #ffffff;
      padding: 1rem 1.25rem;
      border-radius: 10px;
      border: 1px solid var(--color-border);
      display: flex;
      gap: 1.25rem;
      flex-wrap: wrap;
      align-items: center;

      .search-box {
        flex: 1;
        min-width: 280px;
        position: relative;

        .search-icon {
          position: absolute;
          left: 0.85rem;
          top: 50%;
          transform: translateY(-50%);
          font-size: 0.9rem;
        }

        input {
          width: 100%;
          padding: 0.55rem 0.85rem 0.55rem 2.25rem;
          border-radius: 6px;
          border: 1px solid var(--color-border-dark);
          font-family: inherit;
          font-size: 0.9rem;

          &:focus {
            border-color: #d97706;
            outline: none;
          }
        }
      }

      .filter-box {
        display: flex;
        align-items: center;
        gap: 0.5rem;

        label {
          font-size: 0.825rem;
          font-weight: 600;
          color: #4b5563;
        }

        select {
          padding: 0.55rem 0.85rem;
          border-radius: 6px;
          border: 1px solid var(--color-border-dark);
          font-family: inherit;
          font-size: 0.85rem;
        }
      }
    }

    .table-card {
      background: #ffffff;
      border-radius: 10px;
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
    }

    .table-responsive {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;

      th {
        background: #f7f3ea;
        color: #4a0e17;
        text-align: left;
        padding: 0.85rem 1rem;
        font-weight: 700;
        border-bottom: 2px solid var(--color-border);
        white-space: nowrap;
      }

      td {
        padding: 0.85rem 1rem;
        border-bottom: 1px solid var(--color-border);
        color: #374151;
        vertical-align: middle;
      }

      tr:hover td {
        background-color: #fdfbf7;
      }

      .id-badge {
        font-family: monospace;
        color: #d97706;
      }

      .cell-student-info {
        display: flex;
        flex-direction: column;

        .student-name {
          font-weight: 600;
          color: #111827;
        }

        .student-contact {
          font-size: 0.775rem;
          color: #6b7280;
        }
      }

      .batches-count {
        background: #f3f4f6;
        padding: 0.2rem 0.5rem;
        border-radius: 4px;
        font-size: 0.8rem;
        font-weight: 600;
      }

      .cell-actions {
        display: flex;
        gap: 0.5rem;
      }

      .btn-danger {
        background: #fee2e2;
        color: #dc2626;
        border: 1px solid #fca5a5;
        &:hover { background: #fecaca; }
      }

      .btn-success {
        background: #dcfce7;
        color: #166534;
        border: 1px solid #86efac;
        &:hover { background: #bbf7d0; }
      }

      .empty-cell {
        text-align: center;
        padding: 2.5rem;
        color: #6b7280;
      }

      .text-danger { color: #dc2626; }
      .text-success { color: #166534; }
    }

    .modal-sub {
      font-size: 0.85rem;
      color: #6b7280;
      margin-top: 0.25rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin: 1rem 0;

      label {
        font-size: 0.85rem;
        font-weight: 600;
      }

      select {
        padding: 0.65rem 0.85rem;
        border-radius: 6px;
        border: 1px solid #d1d5db;
        font-size: 0.9rem;
      }
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
    }
  `]
})
export class StudentManagementComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  readonly students = signal<StudentAdminItem[] | null>(null);
  readonly loadFailed = signal(false);
  readonly availableBatches = signal<BatchAdminItem[] | null | undefined>(undefined);
  readonly searchQuery = signal('');
  readonly statusFilter = signal('ALL');
  readonly notification = signal('');
  readonly filteredStudents = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return (this.students() ?? []).filter(student =>
      (status === 'ALL' || student.status === status) &&
      (!q || [student.fullName, student.studentNumber, student.email].some(value => value?.toLowerCase().includes(q)))
    );
  });

  readonly selectedStudentForEnroll = signal<StudentAdminItem | null>(null);
  selectedBatchId: number | null = null;

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loadFailed.set(false);
    this.adminApi.getStudents().subscribe({
      next: data => this.students.set(data),
      error: () => this.loadFailed.set(true)
    });
  }

  private updateStudent(id: number, changes: Partial<StudentAdminItem>): void {
    this.students.update(rows => rows && rows.map(row => row.id === id ? { ...row, ...changes } : row));
  }

  toggleStatus(student: StudentAdminItem): void {
    const nextStatus = student.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    this.adminApi.toggleStudentStatus(student.id, nextStatus).subscribe({
      next: () => {
        this.updateStudent(student.id, { status: nextStatus });
        this.notification.set(`Student ${student.fullName} status updated to ${nextStatus}.`);
        setTimeout(() => this.notification.set(''), 3500);
      }
    });
  }

  openEnrollModal(student: StudentAdminItem): void {
    this.selectedStudentForEnroll.set(student);
    this.selectedBatchId = null;
    if (this.availableBatches() === undefined) this.loadBatches();
  }

  loadBatches(): void {
    this.availableBatches.set(null);
    this.adminApi.getBatches().subscribe({
      next: batches => this.availableBatches.set(batches),
      error: () => this.availableBatches.set(undefined)
    });
  }

  closeEnrollModal(): void {
    this.selectedStudentForEnroll.set(null);
    this.selectedBatchId = null;
  }

  confirmEnrollment(): void {
    const student = this.selectedStudentForEnroll();
    if (!student || !this.selectedBatchId) return;
    const batch = this.availableBatches()?.find(b => b.id === this.selectedBatchId);

    this.adminApi.enrollStudent(student.id, this.selectedBatchId).subscribe({
      next: () => {
        this.updateStudent(student.id, { enrolledBatchesCount: student.enrolledBatchesCount + 1 });
        this.notification.set(`Student ${student.fullName} successfully enrolled into batch "${batch?.name}".`);
        this.closeEnrollModal();
        setTimeout(() => this.notification.set(''), 4000);
      }
    });
  }
}
