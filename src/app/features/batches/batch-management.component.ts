import { CreateRecordComponent, RemoveRecordComponent } from '../../shared/record-actions.component';
import { rxResource } from '@angular/core/rxjs-interop';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../core/services/admin-api.service';

@Component({
  selector: 'app-batch-management',
  standalone: true,
  imports: [CreateRecordComponent, RemoveRecordComponent, CommonModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Class Batches & Cohorts</h1>
          <p class="subtitle">Module 5 — Studio Allocation, Capacity Thresholds, Assigned Gurus & Weekly Schedules</p>
        </div>
        <app-create-record resource="classes" label="batch" (saved)="refreshData()"/>
      </div>

      @if (batches.isLoading()) {
        <p role="status">Loading class batches…</p>
      } @else if (batches.error()) {
        <div role="alert">
          Unable to load class batches.
          <button type="button" class="btn btn-secondary btn-sm" (click)="batches.reload()">Retry</button>
        </div>
      } @else if (!batches.value()?.length) {
        <p role="status">No class batches found.</p>
      } @else {
        <div class="table-card">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Batch Name & Style</th>
                  <th>Assigned Guru</th>
                  <th>Level & Cohort</th>
                  <th>Studio Room</th>
                  <th>Weekly Schedule</th>
                  <th>Enrollment Capacity</th>
                  <th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let b of batches.value()">
                  <td class="cell-batch-title">
                    <span class="style-tag">{{ b.danceStyleName }}</span>
                    <strong class="batch-name">{{ b.name }}</strong>
                  </td>
                  <td>{{ b.instructorName }}</td>
                  <td>
                    <span class="level-chip">{{ b.level }}</span> &bull; {{ b.ageGroup }}
                  </td>
                  <td>
                    <span class="room-chip">{{ b.roomNumber }}</span>
                  </td>
                  <td class="cell-schedule">{{ b.schedule }}</td>
                  <td class="cell-capacity">
                    <div class="cap-text">
                      <strong>{{ b.currentEnrollment }}</strong> / {{ b.maxCapacity }} Seats
                    </div>
                    <div class="cap-progress-bg">
                      <div
                        class="cap-progress-fill"
                        [style.width.%]="(b.currentEnrollment / b.maxCapacity) * 100"
                        [class.near-full]="(b.currentEnrollment / b.maxCapacity) >= 0.8"
                      ></div>
                    </div>
                  </td>
                  <td>
                    <span class="badge badge-active">{{ b.status }}</span>
                  </td>
                  <td><app-remove-record resource="classes" [recordId]="b.id" [name]="b.name" (removed)="refreshData()"/></td>
                </tr>
              </tbody>
            </table>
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

      .cell-batch-title {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;

        .style-tag {
          font-size: 0.7rem;
          font-weight: 700;
          color: #d97706;
          text-transform: uppercase;
        }

        .batch-name {
          color: #111827;
        }
      }

      .level-chip {
        font-size: 0.75rem;
        font-weight: 600;
        background: #f3f4f6;
        padding: 0.15rem 0.4rem;
        border-radius: 4px;
      }

      .room-chip {
        background: #fef3c7;
        color: #92400e;
        padding: 0.15rem 0.45rem;
        border-radius: 4px;
        font-size: 0.8rem;
        font-weight: 600;
      }

      .cell-schedule {
        font-size: 0.825rem;
        color: #4b5563;
      }

      .cell-capacity {
        min-width: 130px;

        .cap-text {
          font-size: 0.8rem;
          margin-bottom: 0.25rem;
        }

        .cap-progress-bg {
          width: 100%;
          height: 6px;
          background: #e5e7eb;
          border-radius: 3px;
          overflow: hidden;

          .cap-progress-fill {
            height: 100%;
            background: #10b981;
            border-radius: 3px;

            &.near-full {
              background: #d97706;
            }
          }
        }
      }
    }
  `]
})
export class BatchManagementComponent {
  private readonly adminApi = inject(AdminApiService);

  readonly batches = rxResource({ stream: () => this.adminApi.getBatches() });

  refreshData(): void {
    this.batches.reload();
  }
}
