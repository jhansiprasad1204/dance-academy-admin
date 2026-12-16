import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AttendanceFilter } from '../../core/models/admin.models';

@Component({
  selector: 'app-reports-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Academy Attendance Analytics & Reports</h1>
          <p class="subtitle">Module 15 — Cross-batch attendance metrics, Guru-Shishya compliance rates, and raw CSV ledger exports</p>
        </div>
        <button class="btn btn-primary" (click)="exportCsv()" [disabled]="exporting()">
          <span *ngIf="!exporting()">📥 Export Attendance CSV</span>
          <span *ngIf="exporting()">Generating CSV...</span>
        </button>
      </div>

      <div *ngIf="notification()" role="status" class="alert-box success">
        {{ notification() }}
      </div>

      <!-- Date Filter Bar -->
      <div class="filter-card">
        <div class="filter-inputs">
          <div class="filter-field">
            <label>Start Date</label>
            <input type="date" [(ngModel)]="startDate" class="date-input" />
          </div>
          <div class="filter-field">
            <label>End Date</label>
            <input type="date" [(ngModel)]="endDate" class="date-input" />
          </div>
          <div class="filter-field">
            <label>Dance Style</label>
            <select [(ngModel)]="selectedStyle" class="select-input">
              <option value="ALL">All Classical Styles</option>
              <option value="Bharatanatyam">Bharatanatyam</option>
              <option value="Kathak">Kathak</option>
              <option value="Odissi">Odissi</option>
              <option value="Kuchipudi">Kuchipudi</option>
              <option value="Mohiniyattam">Mohiniyattam</option>
            </select>
          </div>
          <button class="btn btn-gold" (click)="refreshData()" [disabled]="report.isLoading()">
            Apply Filters
          </button>
        </div>
        <div class="export-note">
          <span>* Official 80% minimum attendance threshold enforced for semester arangetram and graduation eligibility.</span>
        </div>
      </div>

      <!-- Analytics Cards -->
      @if (report.isLoading()) {
        <p role="status">Loading attendance report…</p>
      } @else if (report.error()) {
        <div role="alert">
          Unable to load attendance report. Check the dates and try again.
          <button type="button" class="btn btn-secondary btn-sm" (click)="refreshData()">Retry</button>
        </div>
      } @else if (report.value(); as summary) {
        <div class="metrics-grid">
          <div class="metric-card compliance-card">
            <div class="metric-header">
              <span class="metric-title">Compliance Rate</span>
              <span class="metric-badge" [class.badge-pass]="summary.complianceRate >= 80" [class.badge-warn]="summary.complianceRate < 80">
                {{ summary.complianceRate >= 80 ? 'Threshold Met' : 'Below 80% Target' }}
              </span>
            </div>
            <div class="metric-main-value">
              {{ summary.complianceRate }}<span class="pct-sign">%</span>
            </div>
            <div class="compliance-bar-wrapper">
              <div class="compliance-bar" [style.width.%]="summary.complianceRate"></div>
            </div>
            <div class="metric-footer">Target minimum: 80.0% for certificate issuance</div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-title">Total Records</span>
              <span class="metric-icon">📋</span>
            </div>
            <div class="metric-val text-charcoal">{{ summary.totalRecords | number }}</div>
            <div class="metric-sub">Across all batches & sessions</div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-title">Present Marks</span>
              <span class="metric-icon">✅</span>
            </div>
            <div class="metric-val text-success">{{ summary.presentCount | number }}</div>
            <div class="metric-sub">{{ calculatePct(summary.presentCount, summary.totalRecords) }}% of marked sessions</div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-title">Absences</span>
              <span class="metric-icon">❌</span>
            </div>
            <div class="metric-val text-danger">{{ summary.absentCount | number }}</div>
            <div class="metric-sub">{{ calculatePct(summary.absentCount, summary.totalRecords) }}% unexcused absences</div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-title">Late / Excused</span>
              <span class="metric-icon">⏳</span>
            </div>
            <div class="metric-val text-warning">{{ (summary.lateCount + summary.excusedCount) | number }}</div>
            <div class="metric-sub">{{ summary.lateCount }} late, {{ summary.excusedCount }} excused</div>
          </div>
        </div>

        <!-- Style-Wise Breakdown Table -->
        <div class="table-card">
          <div class="table-header-row">
            <h2>Dance Style Attendance Performance</h2>
            <span class="table-sub">Live aggregate breakdown across active disciplines</span>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Classical Style</th>
                  <th>Batches with records</th>
                  <th>Students marked</th>
                  <th>Sessions Held</th>
                  <th>Attendance Rate</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let row of summary.styleBreakdown">
                  <td>
                    <strong class="style-name">{{ row.name }}</strong>
                  </td>
                  <td>{{ row.batches }} Batches</td>
                  <td>{{ row.students }} Shishyas</td>
                  <td>{{ row.sessions }} Sessions</td>
                  <td>
                    <div class="rate-cell">
                      <div class="mini-bar-bg">
                        <div class="mini-bar-fill" [style.width.%]="row.rate"></div>
                      </div>
                      <strong>{{ row.rate }}%</strong>
                    </div>
                  </td>
                  <td>
                    <span class="badge" [class.badge-active]="row.rate >= 80" [class.badge-danger]="row.rate < 80">
                      {{ row.rate >= 80 ? 'EXCELLENT' : 'MONITORING' }}
                    </span>
                  </td>
                </tr>
                @if (!summary.styleBreakdown.length) {
                  <tr><td colspan="6" role="status">No attendance records for these filters.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .filter-card {
      background: #fff;
      padding: 1.25rem 1.5rem;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      margin-bottom: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .filter-inputs {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 1.25rem;
    }
    .filter-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      label {
        font-size: 0.8rem;
        font-weight: 600;
        color: #4b5563;
        text-transform: uppercase;
      }
    }
    .date-input, .select-input {
      padding: 0.5rem 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.9rem;
      background: #fafaf9;
      &:focus {
        outline: 2px solid #d97706;
      }
    }
    .btn-gold {
      background: #d97706;
      color: #fff;
      padding: 0.55rem 1.25rem;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      &:hover {
        background: #b45309;
      }
    }
    .export-note {
      margin-top: 0.75rem;
      font-size: 0.82rem;
      color: #6b7280;
      font-style: italic;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    .metric-card {
      background: #fff;
      padding: 1.25rem;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .compliance-card {
      background: linear-gradient(135deg, #fdfbf7 0%, #fff 100%);
      border-left: 4px solid #4a0e17;
    }
    .metric-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    .metric-title {
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      color: #6b7280;
    }
    .metric-badge {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 4px;
    }
    .badge-pass {
      background: #dcfce7;
      color: #166534;
    }
    .badge-warn {
      background: #fee2e2;
      color: #991b1b;
    }
    .metric-main-value {
      font-family: var(--font-serif, serif);
      font-size: 2.5rem;
      font-weight: 700;
      color: #4a0e17;
      line-height: 1;
      margin: 0.5rem 0;
    }
    .pct-sign {
      font-size: 1.5rem;
      color: #d97706;
    }
    .compliance-bar-wrapper {
      width: 100%;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
      margin: 0.5rem 0;
    }
    .compliance-bar {
      height: 100%;
      background: #15803d;
      border-radius: 4px;
    }
    .metric-footer {
      font-size: 0.75rem;
      color: #6b7280;
    }
    .metric-val {
      font-family: var(--font-serif, serif);
      font-size: 2rem;
      font-weight: 700;
      margin: 0.25rem 0;
    }
    .text-charcoal { color: #1f2937; }
    .text-success { color: #15803d; }
    .text-danger { color: #b91c1c; }
    .text-warning { color: #b45309; }
    .metric-sub {
      font-size: 0.8rem;
      color: #6b7280;
    }
    .table-header-row {
      padding: 1.25rem 1.5rem 0.5rem;
      h2 {
        font-size: 1.15rem;
        color: #4a0e17;
        margin-bottom: 0.2rem;
      }
    }
    .table-sub {
      font-size: 0.85rem;
      color: #6b7280;
    }
    .style-name {
      color: #4a0e17;
      font-size: 0.95rem;
    }
    .rate-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .mini-bar-bg {
      width: 100px;
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;
    }
    .mini-bar-fill {
      height: 100%;
      background: #d97706;
      border-radius: 3px;
    }
  `]
})
export class ReportsAdminComponent {
  private readonly adminApi = inject(AdminApiService);

  startDate = '';
  endDate = '';
  selectedStyle = 'ALL';
  readonly exporting = signal(false);
  readonly notification = signal('');

  private readonly appliedFilters = signal<AttendanceFilter>({});
  readonly report = rxResource({
    params: this.appliedFilters,
    stream: ({ params }) => this.adminApi.getAttendanceReportSummary(params)
  });

  private filters(): AttendanceFilter {
    return {
      startDate: this.startDate || undefined,
      endDate: this.endDate || undefined,
      style: this.selectedStyle === 'ALL' ? undefined : this.selectedStyle
    };
  }

  refreshData(): void {
    this.notification.set('');
    this.appliedFilters.set(this.filters());
  }

  calculatePct(count: number, total: number): number {
    return total ? Math.round((count / total) * 1000) / 10 : 0;
  }

  exportCsv(): void {
    this.exporting.set(true);
    const filter = this.filters();
    this.adminApi.downloadAttendanceCsv(filter).subscribe({
      next: (blob) => {
        this.exporting.set(false);
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = ['attendance-report', filter.startDate, filter.endDate].filter(Boolean).join('-') + '.csv';
        anchor.click();
        window.URL.revokeObjectURL(url);

        this.notification.set('Attendance CSV export downloaded successfully.');
      },
      error: () => {
        this.exporting.set(false);
        this.notification.set('Unable to generate CSV report. Please try again.');
      }
    });
  }
}
