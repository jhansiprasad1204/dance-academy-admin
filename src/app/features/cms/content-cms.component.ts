import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { CmsSectionItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-content-cms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Website Content Management (CMS)</h1>
          <p class="subtitle">Module 10 — Live Public Portal Headlines, Mission Philosophy & Section Content</p>
        </div>
      </div>

      <div *ngIf="notification()" role="status" class="alert-box success">
        {{ notification() }}
      </div>

      @if (sections.isLoading()) {
        <p role="status">Loading website content…</p>
      } @else if (sections.error()) {
        <div role="alert">
          Unable to load website content.
          <button type="button" class="btn btn-secondary btn-sm" (click)="refreshData()">Retry</button>
        </div>
      } @else if (!sections.value()?.length) {
        <p role="status">No website sections found.</p>
      } @else {
        <div class="cms-sections-list">
          <div *ngFor="let sec of sections.value()" class="cms-card">
            <div class="cms-card-header">
              <div>
                <span class="key-pill">Key: {{ sec.sectionKey }}</span>
                <h3>{{ sec.sectionKey | uppercase }}</h3>
              </div>
              <button class="btn btn-primary btn-sm" (click)="saveSection(sec)">
                💾 Save Changes
              </button>
            </div>

            <div class="form-group">
              <label>Headline Title</label>
              <input type="text" [(ngModel)]="sec.title" (ngModelChange)="edited.add(sec.sectionKey)" class="form-control" />
            </div>

            <div class="form-group">
              <label>Subheading / Philosophy Text</label>
              <textarea rows="3" [(ngModel)]="sec.subtitle" (ngModelChange)="edited.add(sec.sectionKey)" class="form-control"></textarea>
            </div>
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
    .cms-sections-list { display: flex; flex-direction: column; gap: 1.5rem; }
    .cms-card { background: #fff; border-radius: 12px; border: 1px solid var(--color-border); padding: 1.5rem; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 1rem;
      .cms-card-header { display: flex; justify-content: space-between; align-items: center; .key-pill { font-family: monospace; font-size: 0.75rem; color: #d97706; background: #fef3c7; padding: 0.15rem 0.45rem; border-radius: 4px; } h3 { font-size: 1.15rem; color: #4a0e17; margin-top: 0.25rem; } }
      .form-group { display: flex; flex-direction: column; gap: 0.35rem; label { font-size: 0.825rem; font-weight: 600; } }
      .form-control { padding: 0.65rem 0.85rem; border-radius: 6px; border: 1px solid #d1d5db; font-family: inherit; font-size: 0.9rem; }
    }
  `]
})
export class ContentCmsComponent {
  private readonly adminApi = inject(AdminApiService);

  readonly sections = rxResource({ stream: () => this.adminApi.getCmsSections() });
  readonly edited = new Set<string>();
  readonly notification = signal('');

  refreshData(): void {
    if (this.edited.size && !confirm('Discard unsaved website edits?')) return;
    this.edited.clear();
    this.sections.reload();
  }

  saveSection(sec: CmsSectionItem): void {
    this.adminApi.updateCmsSection(sec.sectionKey, sec).subscribe({
      next: () => {
        this.edited.delete(sec.sectionKey);
        this.notification.set(`CMS section "${sec.sectionKey}" updated and live synced to public site.`);
        setTimeout(() => this.notification.set(''), 3500);
      }
    });
  }
}
