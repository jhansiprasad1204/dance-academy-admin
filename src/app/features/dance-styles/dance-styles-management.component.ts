import { RemoveRecordComponent } from '../../shared/record-actions.component';
import { rxResource } from '@angular/core/rxjs-interop';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';

@Component({
  selector: 'app-dance-styles-management',
  standalone: true,
  imports: [RemoveRecordComponent, CommonModule, ReactiveFormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Classical Dance Styles CMS</h1>
          <p class="subtitle">Module 4 — Traditional Repertoire, Origin Regions, Curriculum Descriptions & Batches</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()" [disabled]="!danceStyles.hasValue()">
          ➕ Add New Classical Style
        </button>
      </div>

      <div *ngIf="notification()" class="alert-box success" role="status">
        {{ notification() }}
      </div>

      @if (danceStyles.isLoading()) {
        <p role="status">Loading dance styles…</p>
      } @else if (danceStyles.error()) {
        <div role="alert">
          Unable to load dance styles.
          <button type="button" class="btn btn-secondary btn-sm" (click)="danceStyles.reload()">Retry</button>
        </div>
      } @else if (!danceStyles.value()?.length) {
        <p role="status">No dance styles found.</p>
      } @else {
        <div class="styles-grid">
          <div *ngFor="let style of danceStyles.value()" class="style-card">
            <div class="style-card-header">
              <span class="region-pill">📍 {{ style.originRegion }}</span>
              <span class="badge" [class.badge-active]="style.isActive" [class.badge-danger]="!style.isActive">
                {{ style.isActive ? 'Active Curriculum' : 'Inactive' }}
              </span>
            </div>

            <h3>{{ style.name }}</h3>
            <code class="slug-code">/dance-styles/{{ style.slug }}</code>

            <p class="desc">{{ style.description }}</p>

            <div class="style-card-footer">
              <app-remove-record resource="dance-styles" [recordId]="style.id" [name]="style.name" (removed)="refreshData()"/>
              <span *ngIf="style.activeBatchesCount != null" class="batches-info">
                Active Cohorts: <strong>{{ style.activeBatchesCount }} Batches</strong>
              </span>
              <span>{{ style.difficultyLevel | titlecase }}</span>
            </div>
          </div>
        </div>
      }

      <!-- Add New Style Modal -->
      <div *ngIf="showAddModal()" class="modal-backdrop" (click)="closeAddModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button class="modal-close-btn" (click)="closeAddModal()">&times;</button>
          <div class="modal-header">
            <h3>Add New Classical Dance Style</h3>
          </div>

          <form [formGroup]="styleForm" (ngSubmit)="onSaveStyle()" class="modal-form">
            <div class="form-group">
              <label for="name">Style Name *</label>
              <input id="name" type="text" formControlName="name" placeholder="e.g. Mohiniyattam" (input)="autoGenerateSlug()" />
            </div>

            <div class="form-group">
              <label for="slug">URL Slug *</label>
              <input id="slug" type="text" formControlName="slug" placeholder="e.g. mohiniyattam" />
            </div>

            <div class="form-group">
              <label for="originRegion">Origin Region / State *</label>
              <input id="originRegion" type="text" formControlName="originRegion" placeholder="e.g. Kerala" />
            </div>

            <div class="form-group">
              <label for="difficultyLevel">Difficulty Level *</label>
              <select id="difficultyLevel" formControlName="difficultyLevel">
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div class="form-group">
              <label for="description">Curriculum & Tradition Description *</label>
              <textarea id="description" rows="3" formControlName="description" placeholder="Historical roots, postures, and syllabus overview..."></textarea>
            </div>

            <p role="alert" *ngIf="saveFailed()">Unable to save this style. Check the details and try again.</p>
            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="styleForm.invalid || saving()">
                Save Dance Style
              </button>
              <button type="button" class="btn btn-secondary" (click)="closeAddModal()">
                Cancel
              </button>
            </div>
          </form>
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

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1rem;

      h1 {
        font-size: 1.85rem;
        color: #4a0e17;
      }

      .subtitle {
        color: #6b7280;
        font-size: 0.95rem;
      }
    }

    .alert-box {
      padding: 0.85rem 1rem;
      border-radius: 8px;
      font-size: 0.9rem;
      background: #dcfce7;
      color: #166534;
      border: 1px solid #86efac;
    }

    .styles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .style-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--color-border);
      padding: 1.5rem;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      .style-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .region-pill {
          font-size: 0.75rem;
          font-weight: 700;
          color: #d97706;
          background: #fdfbf7;
          border: 1px solid var(--color-border);
          padding: 0.2rem 0.5rem;
          border-radius: 9999px;
        }
      }

      h3 {
        font-size: 1.3rem;
        color: #4a0e17;
      }

      .slug-code {
        font-family: monospace;
        font-size: 0.75rem;
        color: #6b7280;
      }

      .desc {
        font-size: 0.875rem;
        color: #4b5563;
        line-height: 1.5;
      }

      .style-card-footer {
        margin-top: auto;
        padding-top: 0.75rem;
        border-top: 1px solid #f3f4f6;
        font-size: 0.8rem;
        color: #6b7280;

        strong {
          color: #111827;
        }
      }
    }

    .modal-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1rem;

      .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;

        label {
          font-size: 0.825rem;
          font-weight: 600;
          color: #374151;
        }

        input, select, textarea {
          padding: 0.6rem 0.85rem;
          border-radius: 6px;
          border: 1px solid #d1d5db;
          font-family: inherit;
          font-size: 0.9rem;
        }
      }

      .modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 0.5rem;
      }
    }
  `]
})
export class DanceStylesManagementComponent {
  private fb = inject(FormBuilder);
  private readonly adminApi = inject(AdminApiService);

  readonly danceStyles = rxResource({ stream: () => this.adminApi.getDanceStyles() });

  refreshData(): void {
    this.danceStyles.reload();
  }
  readonly showAddModal = signal(false);
  readonly notification = signal('');
  readonly saving = signal(false);
  readonly saveFailed = signal(false);

  styleForm: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    slug: ['', [Validators.required]],
    originRegion: ['', [Validators.required]],
    difficultyLevel: ['BEGINNER', [Validators.required]],
    description: ['', [Validators.required]]
  });

  openAddModal(): void {
    this.styleForm.reset({ difficultyLevel: 'BEGINNER' });
    this.saveFailed.set(false);
    this.showAddModal.set(true);
  }

  closeAddModal(): void {
    if (!this.saving()) this.showAddModal.set(false);
  }

  autoGenerateSlug(): void {
    const name = this.styleForm.get('name')?.value || '';
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    this.styleForm.patchValue({ slug });
  }

  onSaveStyle(): void {
    if (this.styleForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.saveFailed.set(false);
    this.adminApi.saveDanceStyle(this.styleForm.value).subscribe({
      next: style => {
        this.danceStyles.update(styles => [...(styles ?? []), style]);
        this.saving.set(false);
        this.notification.set(`Dance style "${style.name}" added to curriculum.`);
        this.closeAddModal();
        setTimeout(() => this.notification.set(''), 3500);
      },
      error: () => {
        this.saving.set(false);
        this.saveFailed.set(true);
      }
    });
  }
}
