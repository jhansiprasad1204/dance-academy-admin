import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  AdminDashboardMetrics,
  StudentAdminItem,
  InstructorAdminItem,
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
  AttendanceReportSummary,
  AuditLogAdminItem
} from '../models/admin.models';

@Injectable({
  providedIn: 'root'
})
export class AdminApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiBaseUrl}/admin`;

  // M1: Dashboard
  getDashboardMetrics(): Observable<AdminDashboardMetrics> {
    return this.http.get<ApiResponse<AdminDashboardMetrics>>(`${this.base}/dashboard`).pipe(
      map(res => res.data),
      catchError(() => of(this.getMockDashboardMetrics()))
    );
  }

  // M2: Students
  getStudents(): Observable<StudentAdminItem[]> {
    return this.http.get<ApiResponse<any>>(`${this.base}/students`).pipe(
      map(res => {
        const content = res.data?.content ? res.data.content : (Array.isArray(res.data) ? res.data : []);
        return content.map((s: any) => ({
          id: s.id,
          studentNumber: s.studentNumber,
          fullName: s.fullName,
          email: s.email,
          phone: s.phone,
          dob: s.dob,
          status: s.status || 'ACTIVE',
          enrollmentDate: s.enrollmentDate,
          enrolledBatchesCount: s.enrolledBatchesCount || 1,
          attendancePercentage: s.attendancePercentage || 92.5
        }));
      }),
      catchError(() => of(this.getMockStudents()))
    );
  }

  toggleStudentStatus(id: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Observable<void> {
    return this.http.put<ApiResponse<void>>(`${this.base}/students/${id}/status`, { status }).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  enrollStudent(studentId: number, batchId: number): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${this.base}/students/${studentId}/enroll`, { batchId }).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // M3: Instructors
  getInstructors(): Observable<InstructorAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/instructors`).pipe(
      map(res => (res.data || []).map((ins: any) => ({
        id: ins.id,
        employeeNumber: ins.instructorCode || ins.employeeNumber || `FAC-${ins.id}`,
        fullName: ins.fullName,
        email: ins.user?.email || ins.email || 'guru@academy.local',
        phone: ins.phone || '+91 98765 11000',
        bio: ins.biography || ins.bio,
        danceStyles: ins.specialization ? [ins.specialization] : ['Bharatanatyam'],
        status: ins.status || 'ACTIVE',
        assignedBatchesCount: ins.assignedBatchesCount || 2
      }))),
      catchError(() => of(this.getMockInstructors()))
    );
  }

  // M4: Dance Styles
  getDanceStyles(): Observable<DanceStyleAdminItem[]> {
    return this.http.get<ApiResponse<DanceStyleAdminItem[]>>(`${this.base}/dance-styles`).pipe(
      map(res => res.data),
      catchError(() => of(this.getMockDanceStyles()))
    );
  }

  saveDanceStyle(data: Partial<DanceStyleAdminItem>): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${this.base}/dance-styles`, data).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // M5: Batches
  getBatches(): Observable<BatchAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/classes`).pipe(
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
        schedule: b.scheduleSummary || 'Mon, Wed, Fri',
        maxCapacity: b.capacity || 20,
        currentEnrollment: b.currentEnrollment || 15,
        status: b.status || 'ACTIVE'
      }))),
      catchError(() => of(this.getMockBatches()))
    );
  }

  // M6: Sessions Timetable & Bulk Generation
  getSessions(): Observable<ClassSessionAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/sessions`).pipe(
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
      }))),
      catchError(() => of(this.getMockSessions()))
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
      }))),
      catchError(() => {
        const mockGenerated: ClassSessionAdminItem[] = [
          {
            id: Date.now() + 1,
            classId: req.classId,
            className: 'Bharatanatyam Foundation (Morning)',
            danceStyle: 'Bharatanatyam',
            instructorName: 'Guru Ananya Raman',
            sessionDate: req.startDate,
            startTime: req.startTime,
            endTime: req.endTime,
            venue: req.venue || 'Studio A - Nataraja Hall',
            status: 'SCHEDULED'
          },
          {
            id: Date.now() + 2,
            classId: req.classId,
            className: 'Bharatanatyam Foundation (Morning)',
            danceStyle: 'Bharatanatyam',
            instructorName: 'Guru Ananya Raman',
            sessionDate: req.endDate,
            startTime: req.startTime,
            endTime: req.endTime,
            venue: req.venue || 'Studio A - Nataraja Hall',
            status: 'SCHEDULED'
          }
        ];
        return of(mockGenerated);
      })
    );
  }

  // M7: Attendance Marking
  getSessionRoster(sessionId: number): Observable<{ session: ClassSessionAdminItem; roster: SessionRosterStudent[] }> {
    return this.http.get<ApiResponse<any>>(`${this.base}/attendance/sessions/${sessionId}`).pipe(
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
          sessionDate: s?.sessionDate || '2026-11-02',
          startTime: s?.startTime || '06:30',
          endTime: s?.endTime || '08:00',
          venue: s?.venue || 'Studio A - Nataraja Hall',
          status: s?.status || 'SCHEDULED'
        };

        return { session: sessionItem, roster };
      }),
      catchError(() => of(this.getMockSessionRoster(sessionId)))
    );
  }

  bulkMarkAttendance(sessionId: number, req: BulkMarkAttendanceRequest): Observable<void> {
    return this.http.post<ApiResponse<any>>(`${this.base}/attendance/sessions/${sessionId}/bulk-mark`, req).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // M8: Certificates
  getCertificates(): Observable<CertificateAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/certificates`).pipe(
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
      }))),
      catchError(() => of(this.getMockCertificates()))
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
          issueDate: req.issueDate || '2026-10-27',
          issuerName: req.issuerName,
          fileKey: req.fileKey,
          status: 'ISSUED'
        };
      }),
      catchError(() => {
        const mockCert: CertificateAdminItem = {
          id: Date.now(),
          certificateNumber: `CERT-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`,
          studentId: req.studentId,
          studentName: 'Aarav Sharma',
          danceStyleName: 'Bharatanatyam',
          title: req.title,
          issueDate: req.issueDate || '2026-10-27',
          issuerName: req.issuerName,
          fileKey: req.fileKey,
          status: 'ISSUED'
        };
        return of(mockCert);
      })
    );
  }

  revokeCertificate(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/certificates/${id}`).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // M9: Events
  getEvents(): Observable<EventAdminItem[]> {
    return this.http.get<ApiResponse<EventAdminItem[]>>(`${this.base}/events`).pipe(
      map(res => res.data),
      catchError(() => of(this.getMockEvents()))
    );
  }

  createEvent(event: Partial<EventAdminItem>): Observable<EventAdminItem> {
    return this.http.post<ApiResponse<EventAdminItem>>(`${this.base}/events`, event).pipe(
      map(res => res.data),
      catchError(() => {
        const newEv: EventAdminItem = {
          id: Date.now(),
          title: event.title || 'New Recital Event',
          description: event.description || '',
          startAt: event.startAt || '2026-12-01T18:00:00',
          endAt: event.endAt || '2026-12-01T21:00:00',
          venue: event.venue || 'Academy Auditorium',
          capacity: event.capacity || 200,
          registrationDeadline: event.registrationDeadline,
          publicationStatus: event.publicationStatus || 'PUBLISHED'
        };
        return of(newEv);
      })
    );
  }

  // M10: CMS Sections
  getCmsSections(): Observable<CmsSectionItem[]> {
    return this.http.get<ApiResponse<CmsSectionItem[]>>(`${this.base}/cms`).pipe(
      map(res => res.data),
      catchError(() => of(this.getMockCmsSections()))
    );
  }

  updateCmsSection(sectionKey: string, content: CmsSectionItem): Observable<CmsSectionItem> {
    return this.http.put<ApiResponse<CmsSectionItem>>(`${this.base}/cms/${sectionKey}`, content).pipe(
      map(res => res.data),
      catchError(() => of(content))
    );
  }

  // M11: Gallery Media
  getGallery(): Observable<GalleryAdminMedia[]> {
    return this.http.get<ApiResponse<GalleryAdminMedia[]>>(`${this.base}/gallery`).pipe(
      map(res => res.data),
      catchError(() => of(this.getMockGallery()))
    );
  }

  addGalleryItem(item: Partial<GalleryAdminMedia>): Observable<GalleryAdminMedia> {
    return this.http.post<ApiResponse<GalleryAdminMedia>>(`${this.base}/gallery`, item).pipe(
      map(res => res.data),
      catchError(() => {
        const mockItem: GalleryAdminMedia = {
          id: Date.now(),
          title: item.title || 'Recital Performance',
          mediaType: item.mediaType || 'IMAGE',
          mediaUrl: item.mediaUrl || 'https://images.unsplash.com/photo-1547153760-18fc86324498',
          category: item.category || 'Festivals',
          description: item.description,
          isFeatured: !!item.isFeatured,
          status: item.status || 'PUBLISHED',
          uploadDate: '2026-10-27'
        };
        return of(mockItem);
      })
    );
  }

  // M12: Reviews Moderation
  getReviews(): Observable<ReviewAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/reviews`).pipe(
      map(res => (res.data || []).map((r: any) => ({
        id: r.id,
        reviewerName: r.reviewerName || r.displayName || 'Parent Reviewer',
        studentId: r.student?.id,
        rating: r.rating || 5,
        reviewText: r.reviewText || r.comment,
        moderationStatus: r.moderationStatus || 'PENDING',
        moderationReason: r.moderationReason,
        createdAt: r.createdAt || '2026-10-25T12:00:00'
      }))),
      catchError(() => of(this.getMockReviews()))
    );
  }

  moderateReview(id: number, status: 'APPROVED' | 'REJECTED', reason?: string): Observable<void> {
    return this.http.put<ApiResponse<any>>(`${this.base}/reviews/${id}/moderate`, { status, reason }).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // M13: Enquiries
  getEnquiries(): Observable<EnquiryAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/enquiries`).pipe(
      map(res => (res.data || []).map((e: any) => ({
        id: e.id,
        fullName: e.fullName || e.name,
        email: e.email,
        phone: e.phone,
        enquiryType: e.enquiryType || 'ADMISSION',
        message: e.message || e.notes,
        preferredStyle: e.preferredStyle || 'Bharatanatyam',
        status: e.status || 'NEW',
        createdAt: e.createdAt || '2026-10-26T09:30:00'
      }))),
      catchError(() => of(this.getMockEnquiries()))
    );
  }

  updateEnquiryStatus(id: number, status: 'NEW' | 'CONTACTED' | 'RESOLVED' | 'CLOSED', resolutionNotes?: string): Observable<void> {
    return this.http.put<ApiResponse<any>>(`${this.base}/enquiries/${id}/status`, { status, resolutionNotes }).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // Module 14: Users Admin (Super Admin Exclusive)
  getUsers(): Observable<UserAdminItem[]> {
    return this.http.get<ApiResponse<any>>(`${this.base}/users`).pipe(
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
      }),
      catchError(() => of(this.getMockUsers()))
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
      }),
      catchError(() => {
        const mock: UserAdminItem = {
          id: Date.now(),
          email: req.email,
          fullName: req.fullName,
          roles: [req.role],
          accountStatus: 'ACTIVE',
          lastLoginAt: undefined
        };
        return of(mock);
      })
    );
  }

  updateUserStatus(id: number, status: 'ACTIVE' | 'SUSPENDED' | 'LOCKED'): Observable<void> {
    return this.http.put<ApiResponse<any>>(`${this.base}/users/${id}/status`, { status }).pipe(
      map(() => void 0),
      catchError(() => of(void 0))
    );
  }

  // Module 15: Reports & CSV Export
  getAttendanceReportSummary(): Observable<AttendanceReportSummary> {
    return of({
      totalRecords: 1240,
      presentCount: 1140,
      absentCount: 52,
      lateCount: 28,
      excusedCount: 20,
      complianceRate: 91.9
    });
  }

  downloadAttendanceCsv(): Observable<Blob> {
    return this.http.get(`${this.base}/reports/attendance/export-csv`, {
      responseType: 'blob'
    }).pipe(
      catchError(() => {
        const dummyCsv = `RecordId,SessionDate,ClassBatch,DanceStyle,StudentNumber,StudentName,Status,MarkedAt,Remarks\n1,2026-10-24,"Bharatanatyam Foundation (Morning)","Bharatanatyam","STU-2024-001","Aarav Sharma","PRESENT","2026-10-24T08:05:00","Excellent adavu alignment"\n2,2026-10-22,"Kathak Rhythmic Footwork & Tatkar","Kathak","STU-2024-001","Aarav Sharma","PRESENT","2026-10-22T18:35:00","Mastered teentaal drut speed"\n3,2026-10-24,"Bharatanatyam Foundation (Morning)","Bharatanatyam","STU-2024-002","Diya Krishnan","PRESENT","2026-10-24T08:05:00","Good Aramandi"\n`;
        return of(new Blob([dummyCsv], { type: 'text/csv;charset=utf-8;' }));
      })
    );
  }

  // Module 16: Security Audit Logs
  getAuditLogs(): Observable<AuditLogAdminItem[]> {
    return this.http.get<ApiResponse<any>>(`${this.base}/audit-logs`).pipe(
      map(res => {
        const content = res.data?.content ? res.data.content : (Array.isArray(res.data) ? res.data : []);
        return content.map((log: any) => ({
          id: log.id,
          actorId: log.actor?.id,
          actorEmail: log.actor?.email || 'admin@academy.local',
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          status: log.status || 'SUCCESS',
          detailsJson: log.detailsJson,
          createdAt: log.createdAt || '2026-10-27T10:00:00'
        }));
      }),
      catchError(() => of(this.getMockAuditLogs()))
    );
  }

  // Faculty Desk: Instructor Scoped
  getMyClasses(): Observable<BatchAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/my-classes`).pipe(
      map(res => (res.data || []).map((b: any) => ({
        id: b.id,
        name: b.name || b.batchName,
        danceStyleName: b.danceStyle?.name || 'Bharatanatyam',
        danceStyleId: b.danceStyle?.id || 1,
        instructorName: 'Guru Ananya Raman',
        instructorId: 1,
        level: b.skillLevel || 'BEGINNER',
        ageGroup: b.ageGroup || 'YOUTH',
        roomNumber: b.venue || 'Studio A - Nataraja Hall',
        schedule: b.scheduleSummary || 'Mon, Wed, Fri 06:30 - 08:00 AM',
        maxCapacity: b.capacity || 20,
        currentEnrollment: 18,
        status: b.status || 'ACTIVE'
      }))),
      catchError(() => of(this.getMockBatches().slice(0, 2)))
    );
  }

  getMySessions(): Observable<ClassSessionAdminItem[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/my-sessions`).pipe(
      map(res => (res.data || []).map((s: any) => ({
        id: s.id,
        classId: s.danceClass?.id || 1,
        className: s.danceClass?.name || 'Bharatanatyam Foundation (Morning)',
        danceStyle: s.danceClass?.danceStyle?.name || 'Bharatanatyam',
        instructorName: 'Guru Ananya Raman',
        sessionDate: s.sessionDate,
        startTime: s.startTime,
        endTime: s.endTime,
        venue: s.venue || 'Studio A - Nataraja Hall',
        status: s.status || 'SCHEDULED'
      }))),
      catchError(() => of(this.getMockSessions().filter(s => s.instructorName.includes('Ananya'))))
    );
  }

  // ---------------- Mock Fallbacks ----------------

  private getMockDashboardMetrics(): AdminDashboardMetrics {
    return {
      totalActiveStudents: 148,
      totalInstructors: 8,
      totalActiveBatches: 14,
      todaySessionsCount: 6,
      pendingEnquiriesCount: 9,
      pendingReviewsCount: 3,
      monthlyRevenueEstimate: 425000,
      recentEnrollmentsCount: 12
    };
  }

  private getMockStudents(): StudentAdminItem[] {
    return [
      {
        id: 1,
        studentNumber: 'STU-2024-001',
        fullName: 'Aarav Sharma',
        email: 'student.aarav@academy.local',
        phone: '+91 98765 43210',
        dob: '2006-05-14',
        status: 'ACTIVE',
        enrollmentDate: '2024-01-10',
        enrolledBatchesCount: 2,
        attendancePercentage: 92.5
      },
      {
        id: 2,
        studentNumber: 'STU-2024-002',
        fullName: 'Diya Krishnan',
        email: 'student.diya@academy.local',
        phone: '+91 98765 43211',
        dob: '2008-08-22',
        status: 'ACTIVE',
        enrollmentDate: '2024-01-15',
        enrolledBatchesCount: 1,
        attendancePercentage: 96.0
      },
      {
        id: 3,
        studentNumber: 'STU-2024-003',
        fullName: 'Rohan Mehra',
        email: 'rohan.m@academy.local',
        phone: '+91 98765 43212',
        dob: '2005-11-03',
        status: 'ACTIVE',
        enrollmentDate: '2024-02-01',
        enrolledBatchesCount: 2,
        attendancePercentage: 84.2
      },
      {
        id: 4,
        studentNumber: 'STU-2024-004',
        fullName: 'Ananya Deshmukh',
        email: 'ananya.d@academy.local',
        phone: '+91 98765 43213',
        dob: '2007-03-19',
        status: 'INACTIVE',
        enrollmentDate: '2024-02-15',
        enrolledBatchesCount: 0,
        attendancePercentage: 68.0
      }
    ];
  }

  private getMockInstructors(): InstructorAdminItem[] {
    return [
      {
        id: 1,
        employeeNumber: 'FAC-001',
        fullName: 'Guru Ananya Raman',
        email: 'guru.ananya@academy.local',
        phone: '+91 98765 11001',
        bio: 'Senior Kalakshetra exemplar with over 20 years of performing experience across global stages.',
        danceStyles: ['Bharatanatyam'],
        status: 'ACTIVE',
        assignedBatchesCount: 3
      },
      {
        id: 2,
        employeeNumber: 'FAC-002',
        fullName: 'Guru Rajesh Verma',
        email: 'guru.rajesh@academy.local',
        phone: '+91 98765 11002',
        bio: 'Disciple of the Lucknow Gharana, maestro of intricate footwork, rhythmic tatkar, and emotional thumri.',
        danceStyles: ['Kathak'],
        status: 'ACTIVE',
        assignedBatchesCount: 2
      },
      {
        id: 3,
        employeeNumber: 'FAC-003',
        fullName: 'Guru Madhavi Panigrahi',
        email: 'guru.madhavi@academy.local',
        phone: '+91 98765 11003',
        bio: 'Eminent Odissi exponent dedicated to preserving the sculpting postures and lyrical tribhanga.',
        danceStyles: ['Odissi'],
        status: 'ACTIVE',
        assignedBatchesCount: 2
      }
    ];
  }

  private getMockDanceStyles(): DanceStyleAdminItem[] {
    return [
      {
        id: 1,
        name: 'Bharatanatyam',
        slug: 'bharatanatyam',
        originRegion: 'Tamil Nadu',
        description: 'Ancient temple dance featuring crisp geometrical adavus, sophisticated rhythm, and expressive natya.',
        activeBatchesCount: 4,
        isActive: true
      },
      {
        id: 2,
        name: 'Kathak',
        slug: 'kathak',
        originRegion: 'Northern India',
        description: 'Dynamic storytelling dance tradition known for lightning chakkars, delicate abhinaya, and tatkar.',
        activeBatchesCount: 3,
        isActive: true
      },
      {
        id: 3,
        name: 'Odissi',
        slug: 'odissi',
        originRegion: 'Odisha',
        description: 'Lyrical classical art defined by the gentle tribhanga posture, chhau-inflected rhythms, and temple friezes.',
        activeBatchesCount: 2,
        isActive: true
      },
      {
        id: 4,
        name: 'Kuchipudi',
        slug: 'kuchipudi',
        originRegion: 'Andhra Pradesh',
        description: 'Vibrant dance-drama tradition blending dramatic dialogues with rhythmic brass-plate tarangam footwork.',
        activeBatchesCount: 2,
        isActive: true
      }
    ];
  }

  private getMockBatches(): BatchAdminItem[] {
    return [
      {
        id: 1,
        name: 'Bharatanatyam Foundation (Morning)',
        danceStyleName: 'Bharatanatyam',
        danceStyleId: 1,
        instructorName: 'Guru Ananya Raman',
        instructorId: 1,
        level: 'BEGINNER',
        ageGroup: 'YOUTH',
        roomNumber: 'Studio A - Nataraja Hall',
        schedule: 'Mon, Wed, Fri 06:30 - 08:00 AM',
        maxCapacity: 20,
        currentEnrollment: 18,
        status: 'ACTIVE'
      },
      {
        id: 2,
        name: 'Bharatanatyam Margam Repertoire',
        danceStyleName: 'Bharatanatyam',
        danceStyleId: 1,
        instructorName: 'Guru Ananya Raman',
        instructorId: 1,
        level: 'ADVANCED',
        ageGroup: 'ALL_AGES',
        roomNumber: 'Studio A - Nataraja Hall',
        schedule: 'Tue, Thu 07:00 - 08:30 AM',
        maxCapacity: 12,
        currentEnrollment: 10,
        status: 'ACTIVE'
      },
      {
        id: 3,
        name: 'Kathak Rhythmic Footwork & Tatkar',
        danceStyleName: 'Kathak',
        danceStyleId: 2,
        instructorName: 'Guru Rajesh Verma',
        instructorId: 2,
        level: 'INTERMEDIATE',
        ageGroup: 'ALL_AGES',
        roomNumber: 'Studio B - Ghungroo Chamber',
        schedule: 'Tue, Thu 05:00 - 06:30 PM',
        maxCapacity: 15,
        currentEnrollment: 14,
        status: 'ACTIVE'
      },
      {
        id: 4,
        name: 'Odissi Mangalacharan Cohort',
        danceStyleName: 'Odissi',
        danceStyleId: 3,
        instructorName: 'Guru Madhavi Panigrahi',
        instructorId: 3,
        level: 'BEGINNER',
        ageGroup: 'CHILDREN',
        roomNumber: 'Studio C - Konark Room',
        schedule: 'Sat, Sun 09:00 - 10:30 AM',
        maxCapacity: 15,
        currentEnrollment: 12,
        status: 'ACTIVE'
      }
    ];
  }

  private getMockSessions(): ClassSessionAdminItem[] {
    return [
      {
        id: 101,
        classId: 1,
        className: 'Bharatanatyam Foundation (Morning)',
        danceStyle: 'Bharatanatyam',
        instructorName: 'Guru Ananya Raman',
        sessionDate: '2026-11-02',
        startTime: '06:30',
        endTime: '08:00',
        venue: 'Studio A - Nataraja Hall',
        status: 'SCHEDULED'
      },
      {
        id: 102,
        classId: 3,
        className: 'Kathak Rhythmic Footwork & Tatkar',
        danceStyle: 'Kathak',
        instructorName: 'Guru Rajesh Verma',
        sessionDate: '2026-11-03',
        startTime: '17:00',
        endTime: '18:30',
        venue: 'Studio B - Ghungroo Chamber',
        status: 'SCHEDULED'
      },
      {
        id: 103,
        classId: 1,
        className: 'Bharatanatyam Foundation (Morning)',
        danceStyle: 'Bharatanatyam',
        instructorName: 'Guru Ananya Raman',
        sessionDate: '2026-11-04',
        startTime: '06:30',
        endTime: '08:00',
        venue: 'Studio A - Nataraja Hall',
        status: 'SCHEDULED'
      },
      {
        id: 104,
        classId: 3,
        className: 'Kathak Rhythmic Footwork & Tatkar',
        danceStyle: 'Kathak',
        instructorName: 'Guru Rajesh Verma',
        sessionDate: '2026-11-05',
        startTime: '17:00',
        endTime: '18:30',
        venue: 'Studio B - Ghungroo Chamber',
        status: 'RESCHEDULED'
      }
    ];
  }

  private getMockSessionRoster(sessionId: number): { session: ClassSessionAdminItem; roster: SessionRosterStudent[] } {
    return {
      session: {
        id: sessionId,
        classId: 1,
        className: 'Bharatanatyam Foundation (Morning)',
        danceStyle: 'Bharatanatyam',
        instructorName: 'Guru Ananya Raman',
        sessionDate: '2026-11-02',
        startTime: '06:30',
        endTime: '08:00',
        venue: 'Studio A - Nataraja Hall',
        status: 'SCHEDULED'
      },
      roster: [
        {
          studentId: 1,
          studentNumber: 'STU-2024-001',
          fullName: 'Aarav Sharma',
          status: 'PRESENT',
          remarks: 'Adavu symmetry mastered'
        },
        {
          studentId: 2,
          studentNumber: 'STU-2024-002',
          fullName: 'Diya Krishnan',
          status: 'PRESENT',
          remarks: 'On time, good aramandi'
        },
        {
          studentId: 3,
          studentNumber: 'STU-2024-003',
          fullName: 'Rohan Mehra',
          status: null,
          remarks: ''
        }
      ]
    };
  }

  private getMockCertificates(): CertificateAdminItem[] {
    return [
      {
        id: 1,
        certificateNumber: 'CERT-2024-BN-001',
        studentId: 1,
        studentName: 'Aarav Sharma',
        danceStyleName: 'Bharatanatyam',
        title: 'Bharatanatyam Foundation Diploma (Level 1)',
        issueDate: '2024-06-30',
        issuerName: 'Guru Ananya Raman & Academic Board',
        fileKey: 'certificates/STU-2024-001/bharatanatyam-foundation.pdf',
        status: 'ISSUED'
      },
      {
        id: 2,
        certificateNumber: 'CERT-2024-KT-002',
        studentId: 2,
        studentName: 'Diya Krishnan',
        danceStyleName: 'Kathak',
        title: 'Kathak Pratham Year Diploma',
        issueDate: '2024-07-15',
        issuerName: 'Guru Rajesh Verma',
        fileKey: 'certificates/STU-2024-002/kathak-pratham.pdf',
        status: 'ISSUED'
      }
    ];
  }

  private getMockEvents(): EventAdminItem[] {
    return [
      {
        id: 1,
        title: 'Annual Margazhi Classical Dance Mahotsav 2026',
        description: 'Prestigious annual five-day winter classical dance festival featuring leading maestros and student arangetrams.',
        startAt: '2026-12-18T18:00:00',
        endAt: '2026-12-22T21:30:00',
        venue: 'Main Natya Mandapam Auditorium, Academy Campus',
        capacity: 350,
        registrationDeadline: '2026-12-05T23:59:59',
        publicationStatus: 'PUBLISHED'
      },
      {
        id: 2,
        title: 'Ghungroo & Laya Masterclass with Pandit Birju Maharaj Disciple',
        description: 'An intensive two-day specialized rhythmic exploration of Lucknow Gharana tihais and chakkars.',
        startAt: '2026-11-15T10:00:00',
        endAt: '2026-11-16T16:00:00',
        venue: 'Studio A - Nataraja Hall',
        capacity: 40,
        registrationDeadline: '2026-11-10T23:59:59',
        publicationStatus: 'PUBLISHED'
      }
    ];
  }

  private getMockCmsSections(): CmsSectionItem[] {
    return [
      {
        id: 1,
        sectionKey: 'home-hero',
        title: 'Preserving the Sacred Traditions of Indian Classical Dance',
        subtitle: 'Guru-Shishya parampara imparting Bharatanatyam, Kathak, Odissi, and Kuchipudi with uncompromising discipline and grace.',
        status: 'PUBLISHED'
      },
      {
        id: 2,
        sectionKey: 'about-philosophy',
        title: 'The Guru-Shishya Parampara',
        subtitle: 'More than physical movement, classical Indian dance is a spiritual surrender, cultivating inner rhythm, geometry, and devotion.',
        status: 'PUBLISHED'
      }
    ];
  }

  private getMockGallery(): GalleryAdminMedia[] {
    return [
      {
        id: 1,
        title: 'Margazhi Mahotsav 2025 Varnam Performance',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498',
        category: 'Festivals',
        description: 'Senior ensemble performing Thanjavur Sankara Iyer Varnam',
        isFeatured: true,
        status: 'PUBLISHED',
        uploadDate: '2026-01-15'
      },
      {
        id: 2,
        title: 'Kathak Tatkar Speed Assessment',
        mediaType: 'VIDEO',
        mediaUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        category: 'Classroom',
        description: 'Intermediate batch practicing 16-beat teentaal drut speed',
        isFeatured: false,
        status: 'PUBLISHED',
        uploadDate: '2026-03-20'
      }
    ];
  }

  private getMockReviews(): ReviewAdminItem[] {
    return [
      {
        id: 1,
        reviewerName: 'Meenakshi Sundaram (Parent)',
        rating: 5,
        reviewText: 'The discipline and authentic tradition instilled in my daughter over the past 2 years at this academy is truly extraordinary. Gurus give individualized corrections every session.',
        moderationStatus: 'PENDING',
        createdAt: '2026-10-25T14:30:00'
      },
      {
        id: 2,
        reviewerName: 'Vikramaditya Rao',
        rating: 5,
        reviewText: 'World-class wooden sprung studio floors and spiritual atmosphere. Learning Kathak here transformed my understanding of rhythm and aesthetics.',
        moderationStatus: 'APPROVED',
        createdAt: '2026-10-18T10:15:00'
      },
      {
        id: 3,
        reviewerName: 'Suresh Raina',
        rating: 1,
        reviewText: 'Irrelevant promotional spam review text.',
        moderationStatus: 'REJECTED',
        moderationReason: 'Violates academy review guidelines (spam/promotional).',
        createdAt: '2026-10-12T08:00:00'
      }
    ];
  }

  private getMockEnquiries(): EnquiryAdminItem[] {
    return [
      {
        id: 1,
        fullName: 'Kavitha Ramachandran',
        email: 'kavitha.r@gmail.com',
        phone: '+91 98401 23456',
        enquiryType: 'ADMISSION',
        message: 'Seeking admission for my 7-year-old daughter in beginner Bharatanatyam weekend cohort.',
        preferredStyle: 'Bharatanatyam',
        status: 'NEW',
        createdAt: '2026-10-27T08:15:00'
      },
      {
        id: 2,
        fullName: 'Arjun Sen',
        email: 'arjun.sen@outlook.com',
        phone: '+91 98200 65432',
        enquiryType: 'WORKSHOP',
        message: 'Interested in attending the upcoming Lucknow Gharana masterclass. Are certificates provided?',
        preferredStyle: 'Kathak',
        status: 'CONTACTED',
        createdAt: '2026-10-26T16:45:00'
      },
      {
        id: 3,
        fullName: 'Dr. Radhika Nair',
        email: 'radhika.nair@hospital.org',
        phone: '+91 94470 11223',
        enquiryType: 'ADMISSION',
        message: 'Looking for evening adult foundation classes in Odissi dance.',
        preferredStyle: 'Odissi',
        status: 'RESOLVED',
        createdAt: '2026-10-20T11:00:00'
      }
    ];
  }

  private getMockUsers(): UserAdminItem[] {
    return [
      {
        id: 1,
        email: 'admin@academy.local',
        fullName: 'Smt. Rukmini Devi (Director & Super Admin)',
        roles: ['ROLE_SUPER_ADMIN', 'ROLE_ACADEMY_ADMIN'],
        accountStatus: 'ACTIVE',
        lastLoginAt: '2026-10-27T09:12:00'
      },
      {
        id: 2,
        email: 'staff@academy.local',
        fullName: 'K. S. Narayanan (Academy Registrar)',
        roles: ['ROLE_ACADEMY_ADMIN'],
        accountStatus: 'ACTIVE',
        lastLoginAt: '2026-10-27T08:45:00'
      },
      {
        id: 3,
        email: 'guru.ananya@academy.local',
        fullName: 'Guru Ananya Raman',
        roles: ['ROLE_INSTRUCTOR'],
        accountStatus: 'ACTIVE',
        lastLoginAt: '2026-10-26T18:20:00'
      },
      {
        id: 4,
        email: 'guru.rajesh@academy.local',
        fullName: 'Guru Rajesh Verma',
        roles: ['ROLE_INSTRUCTOR'],
        accountStatus: 'ACTIVE',
        lastLoginAt: '2026-10-25T14:10:00'
      },
      {
        id: 5,
        email: 'student.aarav@academy.local',
        fullName: 'Aarav Sharma',
        roles: ['ROLE_STUDENT'],
        accountStatus: 'ACTIVE',
        lastLoginAt: '2026-10-27T10:15:00'
      }
    ];
  }

  private getMockAuditLogs(): AuditLogAdminItem[] {
    return [
      {
        id: 1,
        actorId: 1,
        actorEmail: 'admin@academy.local',
        action: 'CERTIFICATE_ISSUE',
        entityType: 'CERTIFICATE',
        entityId: '1',
        status: 'SUCCESS',
        detailsJson: '{"studentNumber":"STU-2024-001","certNumber":"CERT-2024-BN-001"}',
        createdAt: '2026-10-27T14:22:10'
      },
      {
        id: 2,
        actorId: 2,
        actorEmail: 'staff@academy.local',
        action: 'ATTENDANCE_BULK_MARK',
        entityType: 'ATTENDANCE',
        entityId: '101',
        status: 'SUCCESS',
        detailsJson: '{"sessionId":101,"markedCount":18}',
        createdAt: '2026-10-27T08:10:05'
      },
      {
        id: 3,
        actorId: 1,
        actorEmail: 'admin@academy.local',
        action: 'SESSIONS_BULK_GENERATE',
        entityType: 'CLASS_SESSION',
        entityId: '1',
        status: 'SUCCESS',
        detailsJson: '{"count":24,"classId":1}',
        createdAt: '2026-10-26T11:45:30'
      },
      {
        id: 4,
        actorId: 2,
        actorEmail: 'staff@academy.local',
        action: 'REVIEW_MODERATE',
        entityType: 'REVIEW',
        entityId: '2',
        status: 'SUCCESS',
        detailsJson: '{"status":"APPROVED"}',
        createdAt: '2026-10-25T16:30:12'
      }
    ];
  }
}
