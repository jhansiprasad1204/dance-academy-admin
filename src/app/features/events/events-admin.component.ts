import { academyInstant, IST } from '../../core/academy-clock';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule, formatDate } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { EventAdminItem } from '../../core/models/admin.models';

@Component({
  selector: 'app-events-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Academy Events & Recitals CMS</h1>
          <p class="subtitle">Module 9 — Margazhi Mahotsav Festivals, Workshops, Venues & Capacity Limits</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          🎪 Publish New Event
        </button>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <div class="events-grid">
        <div *ngFor="let ev of events" class="event-card">
          <div class="event-top">
            <span class="venue-pill">📍 {{ ev.venue }}</span>
            <span class="badge" [class.badge-active]="ev.publicationStatus === 'PUBLISHED'" [class.badge-warning]="ev.publicationStatus !== 'PUBLISHED'">
              {{ ev.publicationStatus }}
            </span>
          </div>

          <h3>{{ ev.title }}</h3>
          <p class="desc">{{ ev.description }}</p>

          <div class="meta-box">
            <div class="meta-row">
              <span>Dates:</span>
              <strong>{{ ev.startAt | date:'dd MMM yyyy, h:mm a':'+0530' }} – {{ ev.endAt | date:'dd MMM yyyy, h:mm a':'+0530' }} IST</strong>
            </div>
            <div class="meta-row">
              <span>Seating Capacity:</span>
              <strong>{{ ev.capacity }} Seats</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Event Modal -->
      <div *ngIf="showAddModal" class="modal-backdrop" (click)="closeAddModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button class="modal-close-btn" (click)="closeAddModal()">&times;</button>
          <div class="modal-header">
            <h3>Publish New Academy Recital or Workshop</h3>
          </div>

          <form [formGroup]="eventForm" (ngSubmit)="onSaveEvent()" class="modal-form">
            <div class="form-group">
              <label for="title">Event Title *</label>
              <input id="title" type="text" formControlName="title" placeholder="e.g. Annual Margazhi Classical Dance Mahotsav" />
            </div>

            <div class="form-group">
              <label for="venue">Venue / Hall *</label>
              <input id="venue" type="text" formControlName="venue" placeholder="e.g. Main Natya Mandapam Auditorium" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="startAt">Start Date & Time (IST) *</label>
                <input id="startAt" type="datetime-local" formControlName="startAt" />
              </div>
              <div class="form-group">
                <label for="endAt">End Date & Time (IST) *</label>
                <input id="endAt" type="datetime-local" formControlName="endAt" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="capacity">Seating Capacity *</label>
                <input id="capacity" type="number" formControlName="capacity" />
              </div>
              <div class="form-group">
                <label for="regDeadline">Registration Deadline (IST)</label>
                <input id="regDeadline" type="datetime-local" formControlName="registrationDeadline" />
              </div>
            </div>

            <div class="form-group">
              <label for="description">Event Overview & Description *</label>
              <textarea id="description" rows="3" formControlName="description"></textarea>
            </div>

            <p role="alert" *ngIf="eventForm.hasError('interval')">The event must end after it starts. Registration must close by the end.</p>
            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="eventForm.invalid">
                Publish Event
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
    .events-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem; }
    .event-card { background: #fff; border-radius: 12px; border: 1px solid var(--color-border); padding: 1.5rem; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 0.85rem;
      .event-top { display: flex; justify-content: space-between; align-items: center; .venue-pill { font-size: 0.75rem; font-weight: 600; color: #92400e; background: #fef3c7; padding: 0.2rem 0.5rem; border-radius: 9999px; } }
      h3 { font-size: 1.25rem; color: #4a0e17; }
      .desc { font-size: 0.875rem; color: #4b5563; line-height: 1.5; }
      .meta-box { margin-top: auto; background: #fdfbf7; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--color-border); font-size: 0.8rem; display: flex; flex-direction: column; gap: 0.35rem; .meta-row { display: flex; justify-content: space-between; } }
    }
    .modal-form { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;
      .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
      .form-group { display: flex; flex-direction: column; gap: 0.35rem; label { font-size: 0.825rem; font-weight: 600; } input, select, textarea { padding: 0.6rem 0.75rem; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.9rem; } }
      .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    }
  `]
})
export class EventsAdminComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);

  events: EventAdminItem[] = [];
  showAddModal = false;
  notification = '';

  eventForm: FormGroup = this.fb.group({
    title: ['', [Validators.required]],
    venue: ['', [Validators.required]],
    startAt: ['', [Validators.required]],
    endAt: ['', [Validators.required]],
    capacity: [350, [Validators.required, Validators.min(1)]],
    registrationDeadline: [''],
    description: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.adminApi.getEvents().subscribe({
      next: (data) => { this.events = data; this.cdr.markForCheck(); }
    });
  }

  openAddModal(): void {
    const hour = 3600000;
    const start = Math.ceil((Date.now() + 60000) / hour) * hour;
    const input = (timestamp: number) => formatDate(timestamp, "yyyy-MM-dd'T'HH:mm", 'en-US', IST);
    this.eventForm.reset({
      title: '', venue: '', description: '', capacity: 350,
      startAt: input(start), endAt: input(start + 2 * hour), registrationDeadline: ''
    });
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
  }

  onSaveEvent(): void {
    if (this.eventForm.invalid) return;

    const value = this.eventForm.value;
    if (value.endAt <= value.startAt || value.registrationDeadline > value.endAt) {
      this.eventForm.setErrors({ interval: true });
      return;
    }
    this.adminApi.createEvent({
      ...value,
      startAt: academyInstant(value.startAt),
      endAt: academyInstant(value.endAt),
      registrationDeadline: value.registrationDeadline ? academyInstant(value.registrationDeadline) : undefined,
      publicationStatus: 'PUBLISHED'
    }).subscribe({
      next: (created) => {
        this.cdr.markForCheck();
        this.events = [created, ...this.events];
        this.notification = `Event "${created.title}" published successfully.`;
        this.closeAddModal();
        setTimeout(() => { this.notification = ''; this.cdr.markForCheck(); }, 4000);
      }
    });
  }
}
