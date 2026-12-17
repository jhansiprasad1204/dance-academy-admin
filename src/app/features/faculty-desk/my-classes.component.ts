import { signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminApiService } from '../../core/services/admin-api.service';
import { BatchAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-my-classes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <div class="faculty-tag-row">
            <h1>My Teaching Batches & Cohorts</h1>
            <span class="badge badge-guru">Faculty Desk</span>
          </div>
          <p class="subtitle">Instructor-scoped view of student batches and traditional Gharana cohorts assigned to your tutelage</p>
        </div>
        <button class="btn btn-outline" (click)="refreshData()">
          🔄 Refresh Batches
        </button>
      </div>

      <button class="btn btn-secondary" (click)="showRequests.set(!showRequests())">Enrollment requests</button>
      @if (showRequests()) {
        @if (requests.isLoading()) { <p>Loading requests...</p> }
        @else if (requests.error()) { <button (click)="requests.reload()">Retry loading requests</button> }
        @else {
          @for (row of requests.value(); track row.id) {
            <article class="batch-card">
              <strong>{{ row.student.fullName }} ({{ row.student.studentNumber }})</strong>
              <p>{{ row.danceClass.name }} / {{ row.danceClass.batchName }} &bull; {{ row.danceClass.scheduleSummary }}</p>
              <button class="btn btn-primary" [disabled]="saving()" (click)="decide(row.id, 'approve')">Approve</button>
              <button class="btn btn-secondary" [disabled]="saving()" (click)="decide(row.id, 'reject')">Decline</button>
            </article>
          } @empty { <p>No pending requests.</p> }
        }
      }

      <div *ngIf="loading" class="empty-state">
        <div class="spinner"></div>
        <p>Loading your assigned teaching cohorts...</p>
      </div>

      <div *ngIf="!loading && batches.length === 0" class="empty-state">
        <p>No active teaching batches are currently assigned to your instructor profile.</p>
      </div>

      <div *ngIf="!loading && batches.length > 0" class="batch-grid">
        <div *ngFor="let b of batches" class="batch-card">
          <div class="card-top">
            <span class="style-badge">{{ b.danceStyleName }}</span>
            <span class="badge" [class.badge-active]="b.status === 'ACTIVE'" [class.badge-danger]="b.status === 'CANCELLED'">
              {{ b.status }}
            </span>
          </div>

          <h2 class="batch-title">{{ b.name }}</h2>
          <p class="batch-meta">Level: <strong>{{ b.level }}</strong> &bull; Group: <strong>{{ b.ageGroup }}</strong></p>

          <div class="details-list">
            <div class="detail-item">
              <span class="detail-label">Weekly Schedule:</span>
              <span class="detail-val">{{ b.schedule }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Studio / Room:</span>
              <span class="detail-val">{{ b.roomNumber }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Enrollment:</span>
              <span class="detail-val">
                <strong>{{ b.currentEnrollment }}</strong> / {{ b.maxCapacity }} Shishyas
                ({{ Math.round((b.currentEnrollment / b.maxCapacity) * 100) }}% full)
              </span>
            </div>
          </div>

          <div class="capacity-meter">
            <div class="capacity-bar" [style.width.%]="(b.currentEnrollment / b.maxCapacity) * 100"></div>
          </div>

          <div class="card-actions">
            <a routerLink="/attendance-marking" class="btn btn-primary btn-block">
              📋 Open Attendance Roll Sheet
            </a>
          </div>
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
    .batch-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }
    .batch-card {
      background: #fff;
      border-radius: 10px;
      border: 1px solid #e5e7eb;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      display: flex;
      flex-direction: column;
      transition: transform 0.2s, box-shadow 0.2s;
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 12px rgba(0,0,0,0.08);
      }
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .style-badge {
      background: #fdfbf7;
      border: 1px solid #d97706;
      color: #b45309;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .batch-title {
      font-family: var(--font-serif, serif);
      font-size: 1.15rem;
      color: #4a0e17;
      margin-bottom: 0.25rem;
      line-height: 1.3;
    }
    .batch-meta {
      font-size: 0.85rem;
      color: #6b7280;
      margin-bottom: 1.25rem;
    }
    .details-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.88rem;
      margin-bottom: 1.25rem;
      background: #fafaf9;
      padding: 0.85rem;
      border-radius: 6px;
    }
    .detail-item {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .detail-label {
      color: #6b7280;
    }
    .detail-val {
      font-weight: 600;
      color: #1f2937;
      text-align: right;
    }
    .capacity-meter {
      width: 100%;
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 1.25rem;
    }
    .capacity-bar {
      height: 100%;
      background: #15803d;
      border-radius: 3px;
    }
    .card-actions {
      margin-top: auto;
    }
    .btn-block {
      display: block;
      width: 100%;
      text-align: center;
      padding: 0.6rem 1rem;
      font-size: 0.9rem;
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
export class MyClassesInstructorComponent implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);
  Math = Math;

  batches: BatchAdminItem[] = [];
  loading = false;

  ngOnInit(): void {
    this.refreshData();
  }

  readonly showRequests = signal(false);
  readonly saving = signal(false);
  readonly requests = rxResource({
    params: () => this.showRequests() ? true : undefined,
    stream: () => this.adminApi.getRequests()
  });

  decide(id: number, action: 'approve' | 'reject') {
    this.saving.set(true);
    this.adminApi.decide(id, action).subscribe({
      next: () => { this.saving.set(false); this.refreshData(); },
      error: () => this.saving.set(false)
    });
  }

  refreshData(): void {
    if (this.showRequests()) this.requests.reload();
    this.loading = true;
    this.adminApi.getMyClasses().subscribe({
      next: (res) => {
        this.changeDetector.markForCheck();
        this.batches = res;
        this.loading = false;
      },
      error: () => {
        this.changeDetector.markForCheck();
        this.loading = false;
      }
    });
  }
}
