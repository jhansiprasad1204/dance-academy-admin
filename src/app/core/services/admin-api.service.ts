import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  AdminDashboardMetrics,
  StudentAdminItem,
  InstructorAdminItem,
  InstructorProfileEdit,
  DanceStyleAdminItem,
  BatchAdminItem,
  ClassSessionAdminItem,
  BulkGenerateSessionsRequest,
  SessionRosterStudent,
  BulkMarkAttendanceRequest,
  CertificateAdminItem,
  IssueCertificateRequest,
  EventAdminItem,
  CmsSectionItem,
  GalleryAdminMedia,
  ReviewAdminItem,
  EnquiryAdminItem,
  UserAdminItem,
  ProvisionUserRequest,
  AttendanceFilter,
  AttendanceReportSummary,
  AuditLogAdminItem
} from '../models/admin.models';

type DanceStyleResponse = Omit<DanceStyleAdminItem, 'originRegion'> & { origin: string };

function toDanceStyle({ origin, ...style }: DanceStyleResponse): DanceStyleAdminItem {
  return { ...style, originRegion: origin };
}

@Injectable({
  providedIn: 'root'
})
export class AdminApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiBaseUrl}/admin`;

  // M1: Dashboard
  getDashboardMetrics(): Observable<AdminDashboardMetrics> {
    return this.http.post<ApiResponse<AdminDashboardMetrics>>(`${this.base}/dashboard`, null).pipe(
      map(res => res.data)
    );
  }

  // M2: Students
  getStudents(): Observable<StudentAdminItem[]> {
    return this.http.post<ApiResponse<any>>(`${this.base}/students/list`, null).pipe(
      map(res => {
        const content = res.data?.content ? res.data.content : (Array.isArray(res.data) ? res.data : []);
        return content.map((s: any) => ({
          id: s.id,
          studentNumber: s.studentNumber,
          fullName: s.fullName,
          email: s.email,
          phone: s.phone,
          dob: s.dateOfBirth,
          status: s.status || 'ACTIVE',
          enrollmentDate: s.enrollmentDate,
          enrolledBatchesCount: s.enrolledBatchesCount ?? null,
          attendancePercentage: s.attendancePercentage ?? null
        }));
      })
    );
  }

  toggleStudentStatus(id: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${this.base}/students/${id}/status`, { status }).pipe(
      map(() => void 0)
    );
  }

  createRecord(resource: 'students' | 'instructors' | 'classes', data: object) {
    return this.http.post(this.base + '/' + resource, data);
  }

  removeRecord(resource: 'students' | 'instructors' | 'classes' | 'dance-styles', id: number) {
    const action = resource === 'students' || resource === 'instructors' ? '/archive' : '/remove';
    return this.http.post(this.base + '/' + resource + '/' + id + action, null);
  }

  saveSession(data: object, id?: number) {
    return this.http.post(this.base + '/sessions/' + (id ? id + '/edit' : 'create'), data);
  }

  getRequests(all = false) {
    return this.http.post<ApiResponse<{
      id: number; student: {fullName: string; studentNumber: string}; danceClass: {name: string; batchName: string; scheduleSummary: string}
    }[]>>(this.base + '/my-classes/requests' + (all ? '/all' : ''), null).pipe(map(res => res.data));
  }

  decide(id: number, decision: 'approve' | 'reject', reason?: string) {
    return this.http.post(this.base + '/my-classes/requests/' + id + '/' + decision, reason ? { reason } : null);
  }

  // M3: Instructors
  getInstructors(): Observable<InstructorAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/instructors/list`, null).pipe(
      map(res => (res.data || []).map((ins: any) => ({
        id: ins.id,
        superAdmin: ins.superAdmin === true,
        promotionAvailable: ins.promotionAvailable === true,
        employeeNumber: ins.instructorCode || ins.employeeNumber || `FAC-${ins.id}`,
        fullName: ins.fullName,
        email: ins.email || '',
        phone: ins.phone || '',
        biography: ins.biography ?? ins.bio ?? '',
        specialization: ins.specialization ?? '',
        qualifications: ins.qualifications ?? '',
        yearsOfExperience: ins.yearsOfExperience ?? 0,
        isPublicFeatured: ins.isPublicFeatured === true,
        danceStyles: ins.specialization ? [ins.specialization] : [],
        status: ins.status || 'ACTIVE',
        assignedBatchesCount: ins.assignedBatchesCount ?? null
      })))
    );
  }

  updateInstructor(id: number, profile: InstructorProfileEdit): Observable<void> {
    return this.http.post<ApiResponse<void>>(this.base + '/instructors/' + id + '/profile', profile)
      .pipe(map(() => undefined));
  }

  setInstructorRole(id: number, superAdmin: boolean): Observable<void> {
    return this.http.post<ApiResponse<void>>(this.base + '/instructors/' + id + '/role', { superAdmin })
      .pipe(map(() => undefined));
  }

  // M4: Dance Styles
  getDanceStyles(): Observable<DanceStyleAdminItem[]> {
    return this.http.post<ApiResponse<DanceStyleResponse[]>>(`${this.base}/dance-styles/list`, null).pipe(
      map(res => res.data.map(toDanceStyle))
    );
  }

  saveDanceStyle(data: Pick<DanceStyleAdminItem, 'name' | 'slug' | 'originRegion' | 'description' | 'difficultyLevel'>): Observable<DanceStyleAdminItem> {
    const { originRegion, ...fields } = data;
    return this.http.post<ApiResponse<DanceStyleResponse>>(`${this.base}/dance-styles`, {
      ...fields, origin: originRegion, isActive: true
    }).pipe(
      map(res => toDanceStyle(res.data))
    );
  }

  // M5: Batches
  getBatches(): Observable<BatchAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/classes/list`, null).pipe(
      map(res => (res.data || []).map((b: any) => ({
        id: b.id,
        name: b.name || b.batchName,
        danceStyleName: b.danceStyle?.name || 'Classical Dance',
        danceStyleId: b.danceStyle?.id || 1,
        instructorName: b.instructor?.fullName || 'Faculty Guru',
        instructorId: b.instructor?.id || 1,
        level: b.skillLevel || 'BEGINNER',
        ageGroup: b.ageGroup || 'YOUTH',
        roomNumber: b.venue || 'Studio A',
        schedule: b.scheduleSummary || 'Schedule pending',
        maxCapacity: b.capacity || 20,
        currentEnrollment: b.currentEnrollment ?? 0,
        status: b.status || 'ACTIVE'
      })))
    );
  }

  // M6: Sessions Timetable & Bulk Generation
  getSessions(): Observable<ClassSessionAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/sessions`, null).pipe(
      map(res => (res.data || []).map((s: any) => ({
        id: s.id,
        classId: s.danceClass?.id || s.classId || 1,
        className: s.danceClass?.name || s.className || 'Classical Batch',
        danceStyle: s.danceClass?.danceStyle?.name || s.danceStyle || 'Bharatanatyam',
        instructorName: s.instructor?.fullName || s.instructorName || 'Guru Ananya Raman',
        sessionDate: s.sessionDate,
        startTime: s.startTime,
        endTime: s.endTime,
        venue: s.venue || 'Studio A - Nataraja Hall',
        status: s.status || 'SCHEDULED'
      })))
    );
  }

  bulkGenerateSessions(req: BulkGenerateSessionsRequest): Observable<ClassSessionAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/sessions/bulk-generate`, req).pipe(
      map(res => (res.data || []).map((s: any) => ({
        id: s.id,
        classId: req.classId,
        className: s.danceClass?.name || 'Generated Batch',
        danceStyle: 'Bharatanatyam',
        instructorName: s.instructor?.fullName || 'Assigned Guru',
        sessionDate: s.sessionDate,
        startTime: s.startTime,
        endTime: s.endTime,
        venue: s.venue || req.venue || 'Studio A',
        status: 'SCHEDULED'
      })))
    );
  }

  // M7: Attendance Marking
  getSessionRoster(sessionId: number): Observable<{ session: ClassSessionAdminItem; roster: SessionRosterStudent[] }> {
    return this.http.post<ApiResponse<any>>(`${this.base}/attendance/sessions/${sessionId}`, null).pipe(
      map(res => {
        const s = res.data?.session;
        const roster = (res.data?.roster || []).map((r: any) => ({
          studentId: r.studentId,
          studentNumber: r.studentNumber,
          fullName: r.fullName,
          status: r.status,
          remarks: r.remarks
        }));

        const sessionItem: ClassSessionAdminItem = {
          id: s?.id || sessionId,
          classId: s?.danceClass?.id || 1,
          className: s?.danceClass?.name || 'Class Session',
          danceStyle: s?.danceClass?.danceStyle?.name || 'Bharatanatyam',
          instructorName: s?.instructor?.fullName || 'Guru Ananya Raman',
          sessionDate: s.sessionDate,
          startTime: s.startTime,
          endTime: s.endTime,
          venue: s?.venue || 'Studio A - Nataraja Hall',
          status: s?.status || 'SCHEDULED'
        };

        return { session: sessionItem, roster };
      })
    );
  }

  bulkMarkAttendance(sessionId: number, req: BulkMarkAttendanceRequest): Observable<void> {
    return this.http.post<ApiResponse<any>>(`${this.base}/attendance/sessions/${sessionId}/bulk-mark`, req).pipe(
      map(() => void 0)
    );
  }

  // M8: Certificates
  getCertificates(): Observable<CertificateAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/certificates/list`, null).pipe(
      map(res => (res.data || []).map((c: any) => ({
        id: c.id,
        certificateNumber: c.certificateNumber,
        studentId: c.student?.id || 1,
        studentName: c.student?.fullName || 'Student Candidate',
        danceStyleName: c.danceStyle?.name || 'Bharatanatyam',
        title: c.title,
        issueDate: c.issueDate,
        issuerName: c.issuerName,
        fileKey: c.fileKey,
        status: c.status || 'ISSUED'
      })))
    );
  }

  issueCertificate(req: IssueCertificateRequest): Observable<CertificateAdminItem> {
    return this.http.post<ApiResponse<any>>(`${this.base}/certificates`, req).pipe(
      map(res => {
        const c = res.data;
        return {
          id: c.id,
          certificateNumber: c.certificateNumber,
          studentId: req.studentId,
          studentName: 'Aarav Sharma',
          danceStyleName: 'Bharatanatyam',
          title: req.title,
          issueDate: c.issueDate,
          issuerName: req.issuerName,
          fileKey: req.fileKey,
          status: 'ISSUED'
        };
      })
    );
  }

  revokeCertificate(id: number): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${this.base}/certificates/${id}/revoke`, null).pipe(
      map(() => void 0)
    );
  }

  // M9: Events
  getEvents(): Observable<EventAdminItem[]> {
    return this.http.post<ApiResponse<EventAdminItem[]>>(`${this.base}/events/list`, null).pipe(
      map(res => res.data)
    );
  }

  createEvent(event: Partial<EventAdminItem>): Observable<EventAdminItem> {
    return this.http.post<ApiResponse<EventAdminItem>>(`${this.base}/events`, event).pipe(
      map(res => res.data)
    );
  }

  // M10: CMS Sections
  getCmsSections(): Observable<CmsSectionItem[]> {
    return this.http.post<ApiResponse<CmsSectionItem[]>>(`${this.base}/cms`, null).pipe(
      map(res => res.data)
    );
  }

  updateCmsSection(sectionKey: string, content: CmsSectionItem): Observable<CmsSectionItem> {
    return this.http.post<ApiResponse<CmsSectionItem>>(`${this.base}/cms/${sectionKey}`, content).pipe(
      map(res => res.data)
    );
  }

  // M11: Gallery Media
  getGallery(): Observable<GalleryAdminMedia[]> {
    return this.http.post<ApiResponse<GalleryAdminMedia[]>>(`${this.base}/gallery/list`, null).pipe(
      map(res => res.data)
    );
  }

  uploadGallery(file: File, media: GalleryAdminMedia): Observable<GalleryAdminMedia> {
    const data = new FormData();
    data.append('file', file);
    data.append('title', media.title);
    data.append('altText', media.title);
    data.append('description', media.description || '');
    data.append('category', media.category);
    return this.http.post<ApiResponse<GalleryAdminMedia>>(this.base + '/gallery/upload', data).pipe(map(res => res.data));
  }

  addGalleryItem(item: Partial<GalleryAdminMedia>): Observable<GalleryAdminMedia> {
    return this.http.post<ApiResponse<GalleryAdminMedia>>(`${this.base}/gallery`, item).pipe(
      map(res => res.data)
    );
  }

  // M12: Reviews Moderation
  getReviews(): Observable<ReviewAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/reviews`, null).pipe(
      map(res => (res.data || []).map((r: any) => ({
        id: r.id,
        reviewerName: r.reviewerName || r.displayName || 'Parent Reviewer',
        studentId: r.student?.id,
        rating: r.rating || 5,
        reviewText: r.reviewText || r.comment,
        moderationStatus: r.moderationStatus || 'PENDING',
        moderationReason: r.moderationReason,
        createdAt: r.createdAt
      })))
    );
  }

  moderateReview(id: number, status: 'APPROVED' | 'REJECTED', reason?: string): Observable<void> {
    return this.http.post<ApiResponse<any>>(`${this.base}/reviews/${id}/moderate`, { status, reason }).pipe(
      map(() => void 0)
    );
  }

  // M13: Enquiries
  getEnquiries(): Observable<EnquiryAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/enquiries`, null).pipe(
      map(res => (res.data || []).map((e: any) => ({
        id: e.id,
        fullName: e.applicantName || e.fullName || e.name,
        email: e.email,
        phone: e.phone,
        enquiryType: e.enquiryType || 'ADMISSION',
        message: e.message || e.notes,
        preferredStyle: e.preferredStyle,
        status: e.status || 'NEW',
        createdAt: e.createdAt
      })))
    );
  }

  updateEnquiryStatus(id: number, status: 'NEW' | 'CONTACTED' | 'RESOLVED' | 'CLOSED', resolutionNotes?: string): Observable<void> {
    return this.http.post<ApiResponse<any>>(`${this.base}/enquiries/${id}/status`, { status, resolutionNotes }).pipe(
      map(() => void 0)
    );
  }

  // Module 14: Users Admin (Super Admin Exclusive)
  getUsers(): Observable<UserAdminItem[]> {
    return this.http.post<ApiResponse<any>>(`${this.base}/users/list`, null).pipe(
      map(res => {
        const content = res.data?.content ? res.data.content : (Array.isArray(res.data) ? res.data : []);
        return content.map((u: any) => ({
          id: u.id,
          email: u.email,
          fullName: u.studentProfile?.fullName || u.instructorProfile?.fullName || u.email,
          roles: (u.roles || []).map((r: any) => r.roleName || r),
          accountStatus: u.accountStatus || 'ACTIVE',
          lastLoginAt: u.lastLoginAt
        }));
      })
    );
  }

  provisionUser(req: ProvisionUserRequest): Observable<UserAdminItem> {
    return this.http.post<ApiResponse<any>>(`${this.base}/users`, req).pipe(
      map(res => {
        const u = res.data;
        const newUser: UserAdminItem = {
          id: u?.id || Date.now(),
          email: req.email,
          fullName: req.fullName || req.email,
          roles: [req.role],
          accountStatus: 'ACTIVE',
          lastLoginAt: undefined
        };
        return newUser;
      })
    );
  }

  updateUserStatus(id: number, status: 'ACTIVE' | 'SUSPENDED' | 'LOCKED'): Observable<void> {
    return this.http.post<ApiResponse<any>>(`${this.base}/users/${id}/status`, { status }).pipe(
      map(() => void 0)
    );
  }

  // Module 15: Reports & CSV Export
  getAttendanceReportSummary(filter: AttendanceFilter): Observable<AttendanceReportSummary> {
    return this.http.post<ApiResponse<AttendanceReportSummary>>(
      this.base + '/reports/attendance/summary', filter
    ).pipe(map(res => res.data));
  }

  downloadAttendanceCsv(filter: AttendanceFilter): Observable<Blob> {
    return this.http.post(this.base + '/reports/attendance/export-csv', filter, {
      responseType: 'blob'
    });
  }

  // Module 16: Security Audit Logs
  getAuditLogs(): Observable<AuditLogAdminItem[]> {
    return this.http.post<ApiResponse<any>>(`${this.base}/audit-logs`, null).pipe(
      map(res => {
        const content = res.data?.content ? res.data.content : (Array.isArray(res.data) ? res.data : []);
        return content.map((log: any) => ({
          id: log.id,
          actorId: log.actorUserId,
          actorEmail: log.actorUserId ? 'User #' + log.actorUserId : 'System',
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          status: log.outcome,
          detailsJson: log.changeDetailsJson,
          createdAt: log.createdAt
        }));
      })
    );
  }

  // Faculty Desk: Instructor Scoped
  getMyClasses(): Observable<BatchAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/my-classes`, null).pipe(
      map(res => (res.data || []).map((b: any) => ({
        id: b.id,
        name: b.name || b.batchName,
        danceStyleName: b.danceStyle?.name || 'Bharatanatyam',
        danceStyleId: b.danceStyle?.id || 1,
        instructorName: b.instructor?.fullName,
        instructorId: b.instructor?.id,
        level: b.skillLevel || 'BEGINNER',
        ageGroup: b.ageGroup || 'YOUTH',
        roomNumber: b.venue || 'Studio A - Nataraja Hall',
        schedule: b.scheduleSummary || 'Schedule pending',
        maxCapacity: b.capacity || 20,
        currentEnrollment: b.currentEnrollment ?? 0,
        status: b.status || 'ACTIVE'
      })))
    );
  }

  getMySessions(): Observable<ClassSessionAdminItem[]> {
    return this.http.post<ApiResponse<any[]>>(`${this.base}/my-sessions`, null).pipe(
      map(res => (res.data || []).map((s: any) => ({
        id: s.id,
        classId: s.danceClass?.id || 1,
        className: s.danceClass?.name || 'Bharatanatyam Foundation (Morning)',
        danceStyle: s.danceClass?.danceStyle?.name || 'Bharatanatyam',
        instructorName: s.instructor?.fullName,
        sessionDate: s.sessionDate,
        startTime: s.startTime,
        endTime: s.endTime,
        venue: s.venue || 'Studio A - Nataraja Hall',
        status: s.status || 'SCHEDULED'
      })))
    );
  }
}
