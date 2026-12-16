import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AuditLogAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <div class="header-badge-row">
            <h1>Security Audit & Compliance Logs</h1>
            <span class="badge badge-maroon">Super Admin Only</span>
          </div>
          <p class="subtitle">Module 16 — Immutable security ledger tracking administrative mutations, diploma conferrals, and RBAC events</p>
        </div>
        <button class="btn btn-outline" (click)="refreshData()">
          🔄 Refresh Ledger
        </button>
      </div>

      <div class="table-card">
        <div class="filter-bar">
          <input
            type="text"
            class="search-input"
            placeholder="Filter by actor email, action (e.g. ATTENDANCE_BULK_MARK), or entity..."
            [(ngModel)]="filterTerm"
          />
          <div class="filter-actions">
            <select [(ngModel)]="statusFilter" class="select-filter">
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Success Only</option>
              <option value="DENIED">Denied Only</option>
              <option value="FAILURE">Failure Only</option>
            </select>
          </div>
        </div>

        <div *ngIf="loading" class="empty-state">
          <div class="spinner"></div>
          <p>Loading security audit ledger...</p>
        </div>

        <div *ngIf="!loading && filteredLogs.length === 0" class="empty-state">
          <p>No audit trail records found matching your filters.</p>
        </div>

        <div *ngIf="!loading && filteredLogs.length > 0" class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor Identity</th>
                <th>Action</th>
                <th>Entity Target</th>
                <th>Outcome</th>
                <th>Payload Details</th>
              </tr>
            </thead>
            <tbody>
              <ng-container *ngFor="let log of filteredLogs">
                <tr>
                  <td class="log-time">
                    <span class="date">{{ log.createdAt | date:'mediumDate':'+0530' }}</span>
                    <span class="time">{{ log.createdAt | date:'HH:mm:ss':'+0530' }} IST</span>
                  </td>
                  <td>
                    <span class="actor-email">{{ log.actorEmail || 'system.internal' }}</span>
                    <span *ngIf="log.actorId" class="actor-id">Actor ID: {{ log.actorId }}</span>
                  </td>
                  <td>
                    <span class="action-tag" [ngClass]="getActionClass(log.action)">
                      {{ log.action }}
                    </span>
                  </td>
                  <td>
                    <span class="entity-type">{{ log.entityType }}</span>
                    <span class="entity-id">#{{ log.entityId }}</span>
                  </td>
                  <td>
                    <span
                      class="badge"
                      [class.badge-active]="log.status === 'SUCCESS'"
                      [class.badge-danger]="log.status === 'DENIED' || log.status === 'FAILURE'"
                    >
                      {{ log.status }}
                    </span>
                  </td>
                  <td>
                    <button
                      *ngIf="log.detailsJson"
                      class="btn-toggle-json"
                      (click)="toggleDetails(log.id)"
                    >
                      {{ expandedLogId === log.id ? 'Hide JSON ▲' : 'View Payload ▼' }}
                    </button>
                    <span *ngIf="!log.detailsJson" class="text-muted">—</span>
                  </td>
                </tr>

                <!-- Expanded Details Row -->
                <tr *ngIf="expandedLogId === log.id" class="details-row">
                  <td colspan="6">
                    <div class="json-viewer">
                      <div class="json-header">Raw Audit Mutation Payload (Event #{{ log.id }})</div>
                      <pre class="json-body">{{ formatJson(log.detailsJson) }}</pre>
                    </div>
                  </td>
                </tr>
              </ng-container>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .header-badge-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .badge-maroon {
      background: #fdf2f4;
      color: #831843;
      border: 1px solid #fbcfe8;
      font-size: 0.75rem;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-weight: 700;
    }
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: #fcfbf9;
      gap: 1rem;
    }
    .search-input {
      flex: 1;
      max-width: 480px;
      padding: 0.55rem 0.85rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.9rem;
      &:focus {
        outline: 2px solid #d97706;
      }
    }
    .select-filter {
      padding: 0.55rem 0.85rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.9rem;
      background: #fff;
    }
    .log-time {
      display: flex;
      flex-direction: column;
      .date {
        font-weight: 600;
        color: #111827;
        font-size: 0.85rem;
      }
      .time {
        font-size: 0.75rem;
        color: #6b7280;
        font-family: monospace;
      }
    }
    .actor-email {
      display: block;
      font-family: monospace;
      font-size: 0.85rem;
      color: #1e3a8a;
      font-weight: 600;
    }
    .actor-id {
      display: block;
      font-size: 0.75rem;
      color: #9ca3af;
    }
    .action-tag {
      display: inline-block;
      padding: 0.2rem 0.55rem;
      border-radius: 4px;
      font-family: monospace;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .action-cert {
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fde68a;
    }
    .action-att {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .action-batch {
      background: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
    }
    .action-user {
      background: #fdf2f4;
      color: #831843;
      border: 1px solid #fbcfe8;
    }
    .action-default {
      background: #f3f4f6;
      color: #374151;
      border: 1px solid #e5e7eb;
    }
    .entity-type {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
    }
    .entity-id {
      display: block;
      font-family: monospace;
      font-size: 0.75rem;
      color: #9ca3af;
    }
    .btn-toggle-json {
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      padding: 0.3rem 0.6rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #374151;
      cursor: pointer;
      &:hover {
        background: #e5e7eb;
      }
    }
    .details-row {
      background: #fdfbf7;
      td {
        padding: 0 !important;
      }
    }
    .json-viewer {
      padding: 1rem 1.5rem;
      border-top: 1px dashed #d1d5db;
      border-bottom: 1px dashed #d1d5db;
    }
    .json-header {
      font-size: 0.78rem;
      font-weight: 700;
      color: #4a0e17;
      text-transform: uppercase;
      margin-bottom: 0.5rem;
    }
    .json-body {
      background: #1e1e1e;
      color: #d4d4d4;
      padding: 1rem;
      border-radius: 6px;
      font-family: monospace;
      font-size: 0.82rem;
      overflow-x: auto;
      max-height: 250px;
    }
    .text-muted {
      color: #9ca3af;
    }
    .empty-state {
      padding: 3rem;
      text-align: center;
      color: #6b7280;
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
export class AuditLogsComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);

  logs: AuditLogAdminItem[] = [];
  filterTerm = '';
  statusFilter = 'ALL';
  loading = false;
  expandedLogId: number | null = null;

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loading = true;
    this.adminApi.getAuditLogs().subscribe({
      next: (res) => {
        this.cdr.markForCheck();
        this.logs = res;
        this.loading = false;
      },
      error: () => {
        this.cdr.markForCheck();
        this.loading = false;
      }
    });
  }

  get filteredLogs(): AuditLogAdminItem[] {
    return this.logs.filter(log => {
      const matchesStatus = this.statusFilter === 'ALL' || log.status === this.statusFilter;
      if (!matchesStatus) return false;

      if (!this.filterTerm.trim()) return true;
      const term = this.filterTerm.toLowerCase();
      return (
        (log.actorEmail && log.actorEmail.toLowerCase().includes(term)) ||
        log.action.toLowerCase().includes(term) ||
        log.entityType.toLowerCase().includes(term) ||
        log.entityId.toLowerCase().includes(term)
      );
    });
  }

  toggleDetails(logId: number): void {
    this.expandedLogId = this.expandedLogId === logId ? null : logId;
  }

  formatJson(rawJson?: string): string {
    if (!rawJson) return '{}';
    try {
      const parsed = JSON.parse(rawJson);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return rawJson;
    }
  }

  getActionClass(action: string): string {
    if (action.includes('CERTIFICATE')) return 'action-cert';
    if (action.includes('ATTENDANCE')) return 'action-att';
    if (action.includes('CLASS') || action.includes('BATCH')) return 'action-batch';
    if (action.includes('USER') || action.includes('ROLE')) return 'action-user';
    return 'action-default';
  }
}
