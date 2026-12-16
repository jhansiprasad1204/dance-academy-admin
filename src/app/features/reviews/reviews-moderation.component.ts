import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ReviewAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-reviews-moderation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Public Reviews Moderation Gate</h1>
          <p class="subtitle">Module 12 — Parent & Student Testimonials Moderation Queue (Approve / Reject)</p>
        </div>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <div class="reviews-list">
        <div *ngFor="let rev of reviews" class="review-mod-card" [class.pending-border]="rev.moderationStatus === 'PENDING'">
          <div class="rev-header">
            <div class="rev-author">
              <strong>{{ rev.reviewerName }}</strong>
              <div class="stars">
                <span *ngFor="let star of [1,2,3,4,5]">
                  {{ star <= rev.rating ? '★' : '☆' }}
                </span>
              </div>
            </div>

            <div class="rev-status-box">
              <span
                class="badge"
                [class.badge-pending]="rev.moderationStatus === 'PENDING'"
                [class.badge-approved]="rev.moderationStatus === 'APPROVED'"
                [class.badge-danger]="rev.moderationStatus === 'REJECTED'"
              >
                {{ rev.moderationStatus }}
              </span>
              <span class="date">{{ rev.createdAt | date:'mediumDate':'+0530' }}</span>
            </div>
          </div>

          <p class="rev-text">"{{ rev.reviewText }}"</p>

          <div *ngIf="rev.moderationReason" class="rev-reason">
            <strong>Rejection Reason:</strong> {{ rev.moderationReason }}
          </div>

          <div class="rev-actions" *ngIf="rev.moderationStatus === 'PENDING'">
            <button class="btn btn-success btn-sm" (click)="moderate(rev, 'APPROVED')">
              ✓ Approve & Publish to Homepage
            </button>
            <button class="btn btn-danger btn-sm" (click)="moderate(rev, 'REJECTED', 'Violates community guidelines')">
              ✕ Reject Review
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mgmt-container { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header h1 { font-size: 1.85rem; color: #4a0e17; }
    .page-header .subtitle { color: #6b7280; font-size: 0.95rem; }
    .alert-box { padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.9rem; background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .reviews-list { display: flex; flex-direction: column; gap: 1rem; }
    .review-mod-card { background: #fff; border-radius: 12px; border: 1px solid var(--color-border); padding: 1.5rem; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 0.75rem;
      &.pending-border { border-left: 4px solid #d97706; background: #fffdf9; }
      .rev-header { display: flex; justify-content: space-between; align-items: center; .rev-author { display: flex; align-items: center; gap: 0.75rem; strong { font-size: 1rem; color: #111827; } .stars { color: #d97706; font-size: 1.1rem; } } .rev-status-box { display: flex; align-items: center; gap: 0.5rem; .date { font-size: 0.75rem; color: #9ca3af; } } }
      .rev-text { font-size: 0.9rem; color: #374151; font-style: italic; line-height: 1.5; }
      .rev-reason { font-size: 0.8rem; color: #dc2626; background: #fee2e2; padding: 0.4rem 0.75rem; border-radius: 6px; }
      .rev-actions { display: flex; gap: 0.75rem; padding-top: 0.5rem; border-top: 1px solid #f3f4f6; }
      .btn-success { background: #166534; color: #fff; border: 1px solid #15803d; &:hover { background: #15803d; } }
      .btn-danger { background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; &:hover { background: #fecaca; } }
    }
  `]
})
export class ReviewsModerationComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  reviews: ReviewAdminItem[] = [];
  notification = '';

  ngOnInit(): void {
    this.adminApi.getReviews().subscribe({
      next: (data) => this.reviews = data
    });
  }

  moderate(rev: ReviewAdminItem, status: 'APPROVED' | 'REJECTED', reason?: string): void {
    this.adminApi.moderateReview(rev.id, status, reason).subscribe({
      next: () => {
        rev.moderationStatus = status;
        if (reason) rev.moderationReason = reason;
        this.notification = `Review from ${rev.reviewerName} marked as ${status}.`;
        setTimeout(() => this.notification = '', 3500);
      }
    });
  }
}
