import { PasswordToggleComponent } from './password-toggle.component';
import { showDialog } from './dialog';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AdminApiService } from '../core/services/admin-api.service';
import { DanceStyleAdminItem, InstructorAdminItem } from '../core/models/admin.models';

@Component({
  selector: 'app-create-record',
  standalone: true,
  imports: [PasswordToggleComponent, FormsModule],
  template: `
    <button type="button" class="btn btn-primary" (click)="open(dialog, form)">+ Add {{ label() }}</button>
    <dialog #dialog class="record-dialog" (cancel)="saving() && $event.preventDefault()">
      <form #form="ngForm" (ngSubmit)="save(form, dialog)">
        <h2>Add {{ label() }}</h2>
        @if (resource() === 'classes') {
          <label>Class name<input name="name" ngModel required maxlength="150"></label>
          <label>Batch name<input name="batchName" ngModel required maxlength="100"></label>
          <label>Dance style<select name="danceStyleId" ngModel required>
            @for (style of styles(); track style.id) { <option [ngValue]="style.id">{{ style.name }}</option> }
          </select></label>
          <label>Instructor<select name="instructorId" ngModel required>
            @for (guru of instructors(); track guru.id) { <option [ngValue]="guru.id">{{ guru.fullName }}</option> }
          </select></label>
          <label>Age group<input name="ageGroup" ngModel required maxlength="50"></label>
          <label>Level<select name="skillLevel" ngModel required>
            <option>BEGINNER</option><option>INTERMEDIATE</option><option>ADVANCED</option>
          </select></label>
          <label>Capacity<input name="capacity" type="number" ngModel required min="1"></label>
          <label>Studio<input name="venue" ngModel required maxlength="100"></label>
          <label>First date<input type="date" name="startDate" ngModel required></label>
          <label>Last date (optional)<input type="date" name="endDate" ngModel></label>
          <fieldset><legend>Weekly class days</legend>
            @for (day of days; track day) {
              <label><input type="checkbox" [name]="day" ngModel>{{ day }}</label>
            }
          </fieldset>
          <label>Start time<input type="time" name="start" ngModel required></label>
          <label>End time<input type="time" name="end" ngModel required></label>
        } @else {
          <label>Full name<input name="fullName" ngModel required maxlength="150"></label>
          <label>Email<input name="email" ngModel type="email" email required maxlength="191"></label>
          <label>Initial password<span class="password-entry"><input #passwordField1 name="password" ngModel autocomplete="new-password" type="password" required minlength="8" maxlength="128" placeholder="At least 8 characters"><app-password-toggle [field]="passwordField1"/></span></label>
          @if (resource() === 'students') {
            <label>Phone<input name="phone" ngModel type="tel" required maxlength="32"></label>
          } @else {
            <label>Specialization<input name="specialization" ngModel required maxlength="255"></label>
            <label>Qualifications<input name="qualifications" ngModel required maxlength="255"></label>
          }
        }
        <footer>
          <button type="button" class="btn btn-secondary" (click)="dialog.close()" [disabled]="saving()">Cancel</button>
          <button class="btn btn-primary" [disabled]="form.invalid || saving()">Add {{ label() }}</button>
        </footer>
      </form>
    </dialog>
  `
})
export class CreateRecordComponent {
  private readonly api = inject(AdminApiService);
  readonly resource = input.required<'students' | 'instructors' | 'classes'>();
  readonly label = input.required<string>();
  readonly saved = output<void>();
  readonly saving = signal(false);
  readonly instructors = signal<InstructorAdminItem[]>([]);
  readonly styles = signal<DanceStyleAdminItem[]>([]);
  readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  open(dialog: HTMLDialogElement, form: NgForm) {
    form.resetForm();
    if (this.resource() === 'classes') {
      this.api.getDanceStyles().subscribe(styles => this.styles.set(styles.filter(s => s.isActive)));
      this.api.getInstructors().subscribe(rows => this.instructors.set(rows.filter(i => i.status === 'ACTIVE')));
    }
    dialog.showModal();
  }

  save(form: NgForm, dialog: HTMLDialogElement) {
    if (form.invalid || this.saving()) return;
    const data = {...form.value};
    if (this.resource() === 'classes') {
      const days = this.days.filter(day => data[day]);
      if (!days.length || data.start >= data.end) return void showDialog('Invalid schedule', 'Select class days and a valid time range.');
      const minutes = (t: string) => Number(t.slice(0,2)) * 60 + Number(t.slice(3));
      data.durationMinutes = minutes(data.end) - minutes(data.start);
      data.scheduleSummary = days.join(' & ') + ' ' + data.start + ' - ' + data.end;
      data.endDate ||= null;
      for (const key of [...this.days, 'start', 'end']) delete data[key];
    }
    this.saving.set(true);
    this.api.createRecord(this.resource(), data).subscribe({
      next: () => { this.saving.set(false); dialog.close(); form.resetForm(); this.saved.emit(); },
      error: () => this.saving.set(false)
    });
  }
}

@Component({
  selector: 'app-remove-record',
  standalone: true,
  template: `
    <button type="button" class="btn btn-secondary btn-sm" [disabled]="saving()"
      [attr.aria-label]="action() + ' ' + name()" [title]="action() + ' ' + name()" (click)="remove()">
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#c01826" stroke-width="2" stroke-linecap="round">
        <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>
      </svg> {{ action() }}</button>
  `
})
export class RemoveRecordComponent {
  private readonly api = inject(AdminApiService);
  readonly resource = input.required<'students' | 'instructors' | 'classes' | 'dance-styles'>();
  readonly recordId = input.required<number>();
  readonly name = input.required<string>();
  readonly removed = output<void>();
  readonly saving = signal(false);

  action() {
    return this.resource() === 'students' || this.resource() === 'instructors' ? 'Archive' : 'Delete';
  }

  async remove() {
    const note = this.action() === 'Archive' ? ' Access will be disabled and history retained.' : '';
    if (await showDialog(this.action() + ' ' + this.name() + '?', note || 'This action cannot be undone.', this.action()) === null) return;
    this.saving.set(true);
    this.api.removeRecord(this.resource(), this.recordId()).subscribe({
      next: () => { this.saving.set(false); this.removed.emit(); },
      error: () => this.saving.set(false)
    });
  }
}
