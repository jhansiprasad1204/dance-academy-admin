export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp?: string;
}

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  roles: string[];
  instructorId?: number | null;
  studentId?: number | null;
}

export interface AdminAuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds?: number;
  refreshToken?: string;
  user: AdminUser;
}

export interface AdminDashboardMetrics {
  activeStudents: number;
  totalInstructors: number;
  totalClasses: number;
  sessionsToday: number;
  pendingEnquiries: number;
  pendingReviews: number;
}

export interface StudentAdminItem {
  id: number;
  studentNumber: string;
  fullName: string;
  email: string;
  phone: string;
  dob?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  enrollmentDate: string;
  enrolledBatchesCount: number;
  attendancePercentage: number;
}

export interface InstructorProfileEdit {
  fullName: string;
  specialization: string;
  qualifications: string;
  yearsOfExperience: number;
  biography: string;
  isPublicFeatured: boolean;
}

export interface InstructorAdminItem extends InstructorProfileEdit {
  superAdmin: boolean;
  promotionAvailable: boolean;
  id: number;
  employeeNumber: string;
  email: string;
  phone: string;
  danceStyles: string[];
  status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
  assignedBatchesCount: number;
}

export interface DanceStyleAdminItem {
  id: number;
  name: string;
  slug: string;
  originRegion: string;
  description: string;
  difficultyLevel: string;
  activeBatchesCount?: number;
  isActive: boolean;
}

export interface BatchAdminItem {
  id: number;
  name: string;
  danceStyleName: string;
  danceStyleId: number;
  instructorName: string;
  instructorId: number;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  ageGroup: 'CHILDREN' | 'YOUTH' | 'ADULTS' | 'ALL_AGES';
  roomNumber: string;
  schedule: string;
  maxCapacity: number;
  currentEnrollment: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

// Module 6
export interface ClassSessionAdminItem {
  id: number;
  classId: number;
  className: string;
  danceStyle: string;
  instructorName: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  status: 'SCHEDULED' | 'RESCHEDULED' | 'CANCELLED' | string;
}

export interface BulkGenerateSessionsRequest {
  classId: number;
  startDate: string;
  endDate: string;
  daysOfWeek: string[];
  startTime: string;
  endTime: string;
  venue?: string;
}

// Module 7
export interface SessionRosterStudent {
  studentId: number;
  studentNumber: string;
  fullName: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | null;
  remarks?: string;
}

export interface BulkMarkAttendanceRequest {
  records: {
    studentId: number;
    status: string;
    remarks?: string;
  }[];
}

// Module 8
export interface CertificateAdminItem {
  id: number;
  certificateNumber: string;
  studentId: number;
  studentName: string;
  danceStyleName: string;
  title: string;
  issueDate: string;
  issuerName: string;
  fileKey: string;
  status: 'ISSUED' | 'REVOKED' | string;
}

export interface IssueCertificateRequest {
  studentId: number;
  danceStyleId: number;
  title: string;
  issuerName: string;
  fileKey: string;
  issueDate?: string;
}

// Module 9
export interface EventAdminItem {
  id: number;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  venue: string;
  capacity: number;
  registrationDeadline?: string;
  publicationStatus: 'PUBLISHED' | 'DRAFT' | 'CANCELLED';
}

// Module 10
export interface CmsSectionItem {
  id?: number;
  sectionKey: string;
  title: string;
  subtitle?: string;
  bodyJson?: string;
  imageKey?: string;
  status: 'PUBLISHED' | 'DRAFT';
}

// Module 11
export interface GalleryAdminMedia {
  id: number;
  title: string;
  mediaType: 'IMAGE' | 'VIDEO';
  mediaKey: string;
  altText: string;
  category: string;
  description?: string;
  publicationStatus: 'PUBLISHED' | 'DRAFT';
  uploadDate: string;
}

// Module 12
export interface ReviewAdminItem {
  id: number;
  reviewerName: string;
  studentId?: number;
  rating: number;
  reviewText: string;
  moderationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  moderationReason?: string;
  createdAt: string;
}

// Module 13
export interface EnquiryAdminItem {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  enquiryType: 'ADMISSION' | 'GENERAL' | 'WORKSHOP';
  message: string;
  preferredStyle?: string;
  status: 'NEW' | 'CONTACTED' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
}

// Module 14
export interface UserAdminItem {
  id: number;
  email: string;
  fullName: string;
  roles: string[];
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'LOCKED';
  lastLoginAt?: string;
}

export interface ProvisionUserRequest {
  email: string;
  password: string;
  role: string;
  fullName: string;
}

// Module 15
export interface AttendanceFilter {
  startDate?: string;
  endDate?: string;
  style?: string;
}

export interface AttendanceReportSummary {
  totalRecords: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  complianceRate: number;
  styleBreakdown: { name: string; batches: number; students: number; sessions: number; rate: number }[];
}

// Module 16
export interface AuditLogAdminItem {
  id: number;
  actorId?: number;
  actorEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  status: string;
  detailsJson?: string;
  createdAt: string;
}
