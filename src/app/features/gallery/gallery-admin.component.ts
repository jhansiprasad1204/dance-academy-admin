import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { GalleryAdminMedia } from '../../core/models/admin.models';

@Component({
  selector: 'app-gallery-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Media Gallery & Archival Asset CMS</h1>
          <p class="subtitle">Module 11 — High-Resolution Performance Images, Classroom Recordings & Lightbox Assets</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          🖼️ Add Media Asset
        </button>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <div class="gallery-grid">
        <div *ngFor="let item of gallery" class="media-card">
          <div class="media-preview-box">
            <img [src]="item.mediaUrl" [alt]="item.title" class="preview-img" onerror="this.src='https://images.unsplash.com/photo-1547153760-18fc86324498'" />
            <span class="type-badge">{{ item.mediaType }}</span>
          </div>

          <div class="media-body">
            <span class="category-tag">{{ item.category }}</span>
            <h4>{{ item.title }}</h4>
            <p class="desc" *ngIf="item.description">{{ item.description }}</p>

            <div class="media-footer">
              <span class="badge badge-active">{{ item.status }}</span>
              <span class="date">{{ item.uploadDate | date:'mediumDate' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Media Modal -->
      <div *ngIf="showAddModal" class="modal-backdrop" (click)="closeAddModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button class="modal-close-btn" (click)="closeAddModal()">&times;</button>
          <div class="modal-header">
            <h3>Add Media Asset to Public Gallery</h3>
          </div>

          <form [formGroup]="mediaForm" (ngSubmit)="onSaveMedia()" class="modal-form">
            <div class="form-group">
              <label for="title">Media Title *</label>
              <input id="title" type="text" formControlName="title" placeholder="e.g. Navaratri Festival Varnam Recital" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="mediaType">Type *</label>
                <select id="mediaType" formControlName="mediaType">
                  <option value="IMAGE">Image</option>
                  <option value="VIDEO">Video</option>
                </select>
              </div>
              <div class="form-group">
                <label for="category">Category *</label>
                <select id="category" formControlName="category">
                  <option value="Festivals">Festivals</option>
                  <option value="Arangetram">Arangetram</option>
                  <option value="Classroom">Classroom & Rehearsals</option>
                  <option value="Workshops">Workshops</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="mediaUrl">Media Image / Video URL *</label>
              <input id="mediaUrl" type="url" formControlName="mediaUrl" placeholder="https://..." />
            </div>

            <div class="form-group">
              <label for="description">Caption / Description</label>
              <textarea id="description" rows="2" formControlName="description"></textarea>
            </div>

            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="mediaForm.invalid">
                Upload & Publish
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
    .mgmt-container { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; h1 { font-size: 1.85rem; color: #4a0e17; } .subtitle { color: #6b7280; font-size: 0.95rem; } }
    .alert-box { padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.9rem; background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .gallery-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; }
    .media-card { background: #fff; border-radius: 12px; border: 1px solid var(--color-border); overflow: hidden; box-shadow: var(--shadow-sm); display: flex; flex-direction: column;
      .media-preview-box { height: 180px; position: relative; background: #f3f4f6; overflow: hidden; .preview-img { width: 100%; height: 100%; object-fit: cover; } .type-badge { position: absolute; top: 0.5rem; right: 0.5rem; background: rgba(0,0,0,0.6); color: #fff; font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px; } }
      .media-body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; flex: 1; .category-tag { font-size: 0.75rem; font-weight: 700; color: #d97706; text-transform: uppercase; } h4 { font-size: 1.1rem; color: #4a0e17; } .desc { font-size: 0.825rem; color: #6b7280; } .media-footer { margin-top: auto; padding-top: 0.75rem; border-top: 1px solid #f3f4f6; display: flex; justify-content: space-between; font-size: 0.75rem; color: #9ca3af; } }
    }
    .modal-form { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;
      .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
      .form-group { display: flex; flex-direction: column; gap: 0.35rem; label { font-size: 0.825rem; font-weight: 600; } input, select, textarea { padding: 0.6rem 0.75rem; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.9rem; } }
      .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    }
  `]
})
export class GalleryAdminComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminApi = inject(AdminApiService);

  gallery: GalleryAdminMedia[] = [];
  showAddModal = false;
  notification = '';

  mediaForm: FormGroup = this.fb.group({
    title: ['', [Validators.required]],
    mediaType: ['IMAGE', [Validators.required]],
    category: ['Festivals', [Validators.required]],
    mediaUrl: ['https://images.unsplash.com/photo-1547153760-18fc86324498', [Validators.required]],
    description: ['']
  });

  ngOnInit(): void {
    this.adminApi.getGallery().subscribe({
      next: (data) => this.gallery = data
    });
  }

  openAddModal(): void {
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
  }

  onSaveMedia(): void {
    if (this.mediaForm.invalid) return;

    this.adminApi.addGalleryItem(this.mediaForm.value).subscribe({
      next: (item) => {
        this.gallery = [item, ...this.gallery];
        this.notification = `Gallery asset "${item.title}" added successfully.`;
        this.closeAddModal();
        setTimeout(() => this.notification = '', 3500);
      }
    });
  }
}

