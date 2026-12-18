import { Component, inject, input, output, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AdminApiService } from '../core/services/admin-api.service';
import { showDialog } from './dialog';

@Component({
  selector: 'app-enrollment-requests',
  template: `
    <button class="btn btn-secondary" type="button" (click)="toggle()" [attr.aria-expanded]="expanded()">
      <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true">
        <path d="M5 10a7 7 0 0 1 14 0c0 5 2 6 2 7H3c0-1 2-2 2-7M9 20q3 4 6 0M12 1v2"/>
      </svg>
      Enrollment requests
      @if (requests.hasValue()) { <span class="count">{{ requests.value().length }}</span> }
    </button>
    @if (expanded()) {
      <section aria-label="Enrollment requests" aria-live="polite">
        @if (requests.isLoading()) { Loading requests... }
        @else if (requests.error()) { <button (click)="requests.reload()">Retry loading requests</button> }
        @else {
          @for (row of requests.value(); track row.id) {
            <article>
              <div>
                <strong>{{ row.student.fullName }} ({{ row.student.studentNumber }})</strong>
                <p>{{ row.danceClass.name }} / {{ row.danceClass.batchName }} &bull; {{ row.danceClass.scheduleSummary }}</p>
              </div>
              <button class="btn btn-primary" [disabled]="saving()" (click)="decide(row.id, 'approve')">Approve</button>
              <button class="btn btn-secondary" [disabled]="saving()" (click)="decide(row.id, 'reject')">Reject</button>
            </article>
          } @empty { No pending requests. }
        }
      </section>
    }
  `,
  styles: [`
    :host { display:block; margin:0 0 1rem; }
    .count { background:#641426; color:white; padding:.1rem .5rem; border-radius:1rem; }
    section { padding:1rem; margin-top:.5rem; background:white; border-radius:.6rem; }
    article { display:flex; gap:.6rem; align-items:center; flex-wrap:wrap; padding:.5rem 0; }
    article div { flex:1 1 16rem; }
    article + article { border-top:1px solid #eee; }
  `]
})
export class EnrollmentRequestsComponent {
  private readonly api = inject(AdminApiService);
  readonly all = input(false);
  readonly decided = output<void>();
  readonly expanded = signal(false);
  readonly saving = signal(false);
  readonly requests = rxResource({
    params: () => this.all() || this.expanded() ? { all: this.all() } : undefined,
    stream: ({ params }) => this.api.getRequests(params.all)
  });

  toggle() {
    this.expanded.update(value => !value);
    if (this.expanded() && this.all()) this.requests.reload();
  }

  async decide(id: number, action: 'approve' | 'reject') {
    const reason = action === 'reject'
      ? await showDialog('Reject class request?', 'The student will see your comment on their profile.', 'Reject', true)
      : undefined;
    if (reason === null || this.saving()) return;
    this.saving.set(true);
    this.api.decide(id, action, reason).subscribe({
      next: () => { this.saving.set(false); this.decided.emit(); },
      error: () => { this.saving.set(false); this.requests.reload(); }
    });
  }
}
