import { MediaPreviewComponent, youtubeId } from '../../shared/media-preview.component';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { GalleryAdminMedia } from '../../core/models/admin.models';

@Component({
  selector: 'app-gallery-admin',
  standalone: true,
  imports: [MediaPreviewComponent, CommonModule, ReactiveFormsModule],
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

      <div *ngIf="notification()" role="status" class="alert-box success">
        {{ notification() }}
      </div>

      @if (gallery.isLoading() && !gallery.hasValue()) {
        <p role="status">Loading media gallery…</p>
      } @else if (gallery.error()) {
        <div role="alert">
          Unable to load media gallery.
          <button type="button" class="btn btn-secondary btn-sm" (click)="refreshData()">Retry</button>
        </div>
      } @else if (!gallery.value()?.length) {
        <p role="status">No media found.</p>
      } @else {
        <div class="gallery-grid">
          <div *ngFor="let item of gallery.value(); trackBy: mediaId" class="media-card">
            <div class="media-preview-box">
              <app-media-preview [mediaKey]="item.mediaKey" [video]="item.mediaType === 'VIDEO'" [alt]="item.altText || item.title"/>
            </div>

            <div class="media-body">
              <span class="category-tag">{{ item.category }}</span>
              <h4>{{ item.title }}</h4>
              <p class="desc" *ngIf="item.description">{{ item.description }}</p>

              <div class="media-footer">
                <span class="badge" [class.badge-active]="item.publicationStatus === 'PUBLISHED'">{{ item.publicationStatus }}</span>
                <span class="date">{{ item.uploadDate | date:'mediumDate' }}</span>
              </div>
            </div>
          </div>
        </div>
      }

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
              <label for="mediaUrl">HTTPS image, YouTube or video URL</label>
              <input [readOnly]="!!file" id="mediaUrl" type="url" formControlName="mediaUrl" placeholder="https://..." />
              <label for="file">Or choose a local image, MP4 or WebM (up to 50 MB)</label>
              <input id="file" #upload type="file" accept=".jpg,.jpeg,.png,.webp,.mp4,.webm"
                (change)="file = upload.files?.item(0) ?? null; mediaForm.patchValue({mediaUrl: ''})">
            </div>

            <div class="form-group">
              <label for="description">Caption / Description</label>
              <textarea id="description" rows="2" formControlName="description"></textarea>
            </div>

            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="mediaForm.invalid || saving() || (!file && !mediaForm.value.mediaUrl)">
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
      .media-key { display: grid; place-items: center; height: 100%; padding: 1rem; overflow-wrap: anywhere; font-size: 0.875rem; }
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
export class GalleryAdminComponent {
  private fb = inject(FormBuilder);
  private readonly adminApi = inject(AdminApiService);

  readonly gallery = rxResource({ stream: () => this.adminApi.getGallery() });
  readonly mediaId = (_: number, item: GalleryAdminMedia) => item.id;
  showAddModal = false;
  readonly notification = signal('');

  mediaForm: FormGroup = this.fb.group({
    title: ['', [Validators.required]],
    mediaType: ['IMAGE', [Validators.required]],
    category: ['Festivals', [Validators.required]],
    mediaUrl: [''],
    description: ['']
  });

  refreshData(): void {
    this.gallery.reload();
  }

  file: File | null = null;
  readonly saving = signal(false);

  openAddModal(): void {
    this.file = null;
    this.mediaForm.reset({mediaType:'IMAGE', category:'Festivals', mediaUrl:''});
    this.showAddModal = true;
  }

  closeAddModal(): void {
    if (!this.saving()) this.showAddModal = false;
  }

  onSaveMedia(): void {
    if (this.mediaForm.invalid || this.saving()) return;
    const { mediaUrl, ...media } = this.mediaForm.value;
    const key = mediaUrl?.trim() ?? '';
    if (this.file && this.file.size > 50 * 1024 * 1024) return alert('Please choose a file smaller than 50 MB.');
    if (!this.file && !youtubeId(key) && !/^https:\/\//i.test(key)) return alert('Enter an HTTPS URL or choose a file.');
    if (youtubeId(key) || /\.(mp4|webm)(\?|$)/i.test(key)) media.mediaType = 'VIDEO';
    this.saving.set(true);
    const request = this.file ? this.adminApi.uploadGallery(this.file, media) :
      this.adminApi.addGalleryItem({ ...media, mediaKey: key, altText: media.title });
    request.subscribe({
      error: () => this.saving.set(false),
      next: (item) => {
        this.saving.set(false);
        this.gallery.update(items => [item, ...(items ?? [])]);
        this.notification.set(`Gallery asset "${item.title}" added successfully.`);
        this.closeAddModal();
        setTimeout(() => this.notification.set(''), 3500);
      }
    });
  }
}
