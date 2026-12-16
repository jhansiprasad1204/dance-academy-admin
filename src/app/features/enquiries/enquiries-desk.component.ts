import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { EnquiryAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-enquiries-desk',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Admissions & Contact Enquiries Resolution Desk</h1>
          <p class="subtitle">Module 13 — Lead Triage, Preferred Classical Style Inquiries & Status Updates</p>
        </div>
      </div>

      <div *ngIf="notification()" role="status" class="alert-box success">
        {{ notification() }}
      </div>

      @if (enquiries.isLoading()) {
        <p role="status">Loading enquiries…</p>
      } @else if (enquiries.error()) {
        <div role="alert">
          Unable to load enquiries.
          <button type="button" class="btn btn-secondary btn-sm" (click)="refreshData()">Retry</button>
        </div>
      } @else if (!enquiries.value()?.length) {
        <p role="status">No enquiries found.</p>
      } @else {
        <div class="table-card">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Candidate & Contact</th>
                  <th>Type & Style</th>
                  <th>Inquiry Message</th>
                  <th>Received Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let enq of enquiries.value()" [class.row-new]="enq.status === 'NEW'">
                  <td class="cell-candidate">
                    <strong>{{ enq.fullName }}</strong>
                    <span class="sub-contact">{{ enq.email }} &bull; {{ enq.phone }}</span>
                  </td>
                  <td>
                    <span class="type-chip">{{ enq.enquiryType }}</span>
                    <div class="style-text">{{ enq.preferredStyle }}</div>
                  </td>
                  <td class="cell-msg">{{ enq.message }}</td>
                  <td>{{ enq.createdAt | date:'mediumDate':'+0530' }}</td>
                  <td>
                    <select
                      [ngModel]="enq.status"
                      (ngModelChange)="onStatusChange(enq, $event)"
                      class="status-select"
                    >
                      <option value="NEW">New Lead</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </td>
                  <td>
                    <span
                      class="badge"
                      [class.badge-pending]="enq.status === 'NEW'"
                      [class.badge-info]="enq.status === 'CONTACTED'"
                      [class.badge-active]="enq.status === 'RESOLVED'"
                      [class.badge-danger]="enq.status === 'CLOSED'"
                    >
                      {{ enq.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mgmt-container { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header h1 { font-size: 1.85rem; color: #4a0e17; }
    .page-header .subtitle { color: #6b7280; font-size: 0.95rem; }
    .alert-box { padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.9rem; background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .table-card { background: #fff; border-radius: 10px; border: 1px solid var(--color-border); overflow: hidden; box-shadow: var(--shadow-sm); }
    .table-responsive { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem;
      th { background: #f7f3ea; color: #4a0e17; text-align: left; padding: 0.85rem 1rem; font-weight: 700; border-bottom: 2px solid var(--color-border); white-space: nowrap; }
      td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
      tr:hover td { background-color: #fdfbf7; }
      .row-new { background-color: #fffdf9; }
      .cell-candidate { display: flex; flex-direction: column; strong { color: #111827; } .sub-contact { font-size: 0.775rem; color: #6b7280; } }
      .type-chip { font-size: 0.7rem; font-weight: 700; color: #d97706; background: #fef3c7; padding: 0.1rem 0.4rem; border-radius: 4px; }
      .style-text { font-size: 0.8rem; color: #4b5563; }
      .cell-msg { max-width: 280px; font-size: 0.825rem; color: #374151; }
      .status-select { padding: 0.35rem 0.6rem; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.8rem; }
    }
  `]
})
export class EnquiriesDeskComponent {
  private readonly adminApi = inject(AdminApiService);

  readonly enquiries = rxResource({ stream: () => this.adminApi.getEnquiries() });
  readonly notification = signal('');

  refreshData(): void {
    this.enquiries.reload();
  }

  onStatusChange(enq: EnquiryAdminItem, nextStatus: 'NEW' | 'CONTACTED' | 'RESOLVED' | 'CLOSED'): void {
    this.adminApi.updateEnquiryStatus(enq.id, nextStatus).subscribe({
      next: () => {
        this.enquiries.update(rows => rows?.map(row => row.id === enq.id
          ? { ...row, status: nextStatus } : row));
        this.notification.set(`Enquiry for ${enq.fullName} updated to ${nextStatus}.`);
        setTimeout(() => this.notification.set(''), 3500);
      }
    });
  }
}
