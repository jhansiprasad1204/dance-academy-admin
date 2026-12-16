import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { CertificateAdminItem, StudentAdminItem, DanceStyleAdminItem, IssueCertificateRequest } from '../../core/models/admin.models';

@Component({
  selector: 'app-certificates-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="mgmt-container">
      <div class="page-header">
        <div>
          <h1>Certificates & Diplomas Issuance Gate</h1>
          <p class="subtitle">Module 8 — Official Credential Verification, Cryptographic Numbers & Revocation Desk</p>
        </div>
        <button class="btn btn-primary" (click)="openIssueModal()">
          📜 Issue Official Certificate
        </button>
      </div>

      <div *ngIf="notification" class="alert-box success">
        {{ notification }}
      </div>

      <div class="table-card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Certificate Number</th>
                <th>Student Awardee</th>
                <th>Classical Style</th>
                <th>Title of Diploma</th>
                <th>Conferred By</th>
                <th>Date of Issue</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let cert of certificates">
                <td>
                  <strong class="cert-code">{{ cert.certificateNumber }}</strong>
                </td>
                <td class="student-name">{{ cert.studentName }}</td>
                <td>
                  <span class="style-pill">{{ cert.danceStyleName }}</span>
                </td>
                <td class="cert-title">{{ cert.title }}</td>
                <td>{{ cert.issuerName }}</td>
                <td>{{ cert.issueDate | date:'mediumDate' }}</td>
                <td>
                  <span
                    class="badge"
                    [class.badge-active]="cert.status === 'ISSUED'"
                    [class.badge-danger]="cert.status === 'REVOKED'"
                  >
                    {{ cert.status }}
                  </span>
                </td>
                <td>
                  <button
                    *ngIf="cert.status === 'ISSUED'"
                    class="btn btn-danger btn-sm"
                    (click)="revokeCertificate(cert)"
                  >
                    Revoke Diploma
                  </button>
                  <span *ngIf="cert.status === 'REVOKED'" class="text-muted">
                    Revocation Logged
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Issue Certificate Modal -->
      <div *ngIf="showIssueModal" class="modal-backdrop" (click)="closeIssueModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <button class="modal-close-btn" (click)="closeIssueModal()">&times;</button>
          <div class="modal-header">
            <h3>Issue Official Academy Diploma</h3>
            <p class="modal-sub">Generate a tamper-evident digital certificate for verified graduation.</p>
          </div>

          <form [formGroup]="certForm" (ngSubmit)="onIssueCertificate()" class="modal-form">
            <div class="form-group">
              <label for="studentId">Select Student Candidate *</label>
              <select id="studentId" formControlName="studentId">
                <option [ngValue]="null">-- Select Student --</option>
                <option *ngFor="let s of students" [ngValue]="s.id">
                  {{ s.fullName }} ({{ s.studentNumber }} &bull; Attendance: {{ s.attendancePercentage }}%)
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="danceStyleId">Classical Dance Style *</label>
              <select id="danceStyleId" formControlName="danceStyleId">
                <option [ngValue]="null">-- Select Dance Style --</option>
                <option *ngFor="let ds of danceStyles" [ngValue]="ds.id">
                  {{ ds.name }} ({{ ds.originRegion }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="title">Certificate Diploma Title *</label>
              <input id="title" type="text" formControlName="title" placeholder="e.g. Bharatanatyam Foundation Level 1 Diploma" />
            </div>

            <div class="form-group">
              <label for="issuerName">Conferred By (Guru / Board) *</label>
              <input id="issuerName" type="text" formControlName="issuerName" placeholder="e.g. Guru Ananya Raman & Academic Board" />
            </div>

            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="certForm.invalid || issuing">
                <span *ngIf="!issuing">📜 Issue Certificate</span>
                <span *ngIf="issuing">Generating...</span>
              </button>
              <button type="button" class="btn btn-secondary" (click)="closeIssueModal()">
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
    .table-card { background: #fff; border-radius: 10px; border: 1px solid var(--color-border); overflow: hidden; box-shadow: var(--shadow-sm); }
    .table-responsive { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem;
      th { background: #f7f3ea; color: #4a0e17; text-align: left; padding: 0.85rem 1rem; font-weight: 700; border-bottom: 2px solid var(--color-border); white-space: nowrap; }
      td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
      tr:hover td { background-color: #fdfbf7; }
      .cert-code { font-family: monospace; color: #d97706; }
      .student-name { font-weight: 600; color: #111827; }
      .style-pill { font-size: 0.75rem; font-weight: 700; color: #4a0e17; background: #fdfbf7; border: 1px solid var(--color-border); padding: 0.15rem 0.5rem; border-radius: 4px; }
      .cert-title { max-width: 260px; }
      .btn-danger { background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; &:hover { background: #fecaca; } }
      .text-muted { color: #9ca3af; font-size: 0.775rem; font-style: italic; }
    }
    .modal-form { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;
      .form-group { display: flex; flex-direction: column; gap: 0.35rem; label { font-size: 0.825rem; font-weight: 600; } input, select { padding: 0.6rem 0.75rem; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.9rem; } }
      .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    }
  `]
})
export class CertificatesAdminComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private adminApi = inject(AdminApiService);

  certificates: CertificateAdminItem[] = [];
  students: StudentAdminItem[] = [];
  danceStyles: DanceStyleAdminItem[] = [];

  showIssueModal = false;
  issuing = false;
  notification = '';

  certForm: FormGroup = this.fb.group({
    studentId: [null, [Validators.required]],
    danceStyleId: [null, [Validators.required]],
    title: ['', [Validators.required]],
    issuerName: ['Guru Ananya Raman & Academic Board', [Validators.required]]
  });

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.adminApi.getCertificates().subscribe({
      next: (data) => { this.certificates = data; this.cdr.markForCheck(); }
    });
  }

  openIssueModal(): void {
    this.adminApi.getStudents().subscribe({
      next: (s) => { this.students = s; this.cdr.markForCheck(); }
    });
    this.adminApi.getDanceStyles().subscribe({
      next: (ds) => { this.danceStyles = ds; this.cdr.markForCheck(); }
    });
    this.showIssueModal = true;
  }

  closeIssueModal(): void {
    this.showIssueModal = false;
  }

  onIssueCertificate(): void {
    if (this.certForm.invalid) return;

    this.issuing = true;
    const val = this.certForm.value;
    const req: IssueCertificateRequest = {
      studentId: val.studentId,
      danceStyleId: val.danceStyleId,
      title: val.title,
      issuerName: val.issuerName,
      fileKey: `certificates/STU-${val.studentId}/diploma.pdf`
    };

    this.adminApi.issueCertificate(req).subscribe({
      next: (created) => {
        this.cdr.markForCheck();
        this.issuing = false;
        this.certificates = [created, ...this.certificates];
        this.notification = `Certificate ${created.certificateNumber} successfully issued.`;
        this.closeIssueModal();
        setTimeout(() => { this.notification = ''; this.cdr.markForCheck(); }, 4000);
      },
      error: () => {
        this.cdr.markForCheck();
        this.issuing = false;
      }
    });
  }

  revokeCertificate(cert: CertificateAdminItem): void {
    if (!confirm(`Are you sure you want to revoke certificate ${cert.certificateNumber}? This action is audited.`)) return;

    this.adminApi.revokeCertificate(cert.id).subscribe({
      next: () => {
        cert.status = 'REVOKED';
        this.notification = `Certificate ${cert.certificateNumber} has been revoked.`;
        setTimeout(() => { this.notification = ''; this.cdr.markForCheck(); }, 4000);
      }
    });
  }
}
