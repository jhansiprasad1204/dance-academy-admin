import { Routes } from '@angular/router';
import { AdminLoginComponent } from './features/auth/admin-login.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { adminAuthGuard, superAdminGuard } from './core/auth/admin-auth.guard';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { StudentManagementComponent } from './features/students/student-management.component';
import { InstructorManagementComponent } from './features/instructors/instructor-management.component';
import { DanceStylesManagementComponent } from './features/dance-styles/dance-styles-management.component';
import { BatchManagementComponent } from './features/batches/batch-management.component';
import { TimetableSessionsComponent } from './features/sessions/timetable-sessions.component';
import { AttendanceMarkingComponent } from './features/attendance/attendance-marking.component';
import { CertificatesAdminComponent } from './features/certificates/certificates-admin.component';
import { EventsAdminComponent } from './features/events/events-admin.component';
import { ContentCmsComponent } from './features/cms/content-cms.component';
import { GalleryAdminComponent } from './features/gallery/gallery-admin.component';
import { ReviewsModerationComponent } from './features/reviews/reviews-moderation.component';
import { EnquiriesDeskComponent } from './features/enquiries/enquiries-desk.component';
import { UsersAdminComponent } from './features/users/users-admin.component';
import { ReportsAdminComponent } from './features/reports/reports-admin.component';
import { AuditLogsComponent } from './features/audit-logs/audit-logs.component';
import { MyClassesInstructorComponent } from './features/faculty-desk/my-classes.component';
import { MySessionsInstructorComponent } from './features/faculty-desk/my-sessions.component';

export const routes: Routes = [
  {
    path: 'login',
    component: AdminLoginComponent,
    title: 'Staff & Faculty Sign In | Classical Dance Academy'
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [adminAuthGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        component: AdminDashboardComponent,
        title: 'Operations Dashboard | Classical Dance Academy'
      },
      {
        path: 'students',
        component: StudentManagementComponent,
        title: 'Student Directory | Classical Dance Academy'
      },
      {
        path: 'instructors',
        component: InstructorManagementComponent,
        title: 'Faculty Roster | Classical Dance Academy'
      },
      {
        path: 'dance-styles',
        component: DanceStylesManagementComponent,
        title: 'Dance Styles CMS | Classical Dance Academy'
      },
      {
        path: 'batches',
        component: BatchManagementComponent,
        title: 'Class Batches | Classical Dance Academy'
      },
      {
        path: 'sessions',
        component: TimetableSessionsComponent,
        title: 'Session Timetable | Classical Dance Academy'
      },
      {
        path: 'attendance-marking',
        component: AttendanceMarkingComponent,
        title: 'Attendance Marking | Classical Dance Academy'
      },
      {
        path: 'certificates-admin',
        component: CertificatesAdminComponent,
        title: 'Certificates Admin | Classical Dance Academy'
      },
      {
        path: 'events-admin',
        component: EventsAdminComponent,
        title: 'Events CMS | Classical Dance Academy'
      },
      {
        path: 'content-cms',
        component: ContentCmsComponent,
        title: 'Website Content CMS | Classical Dance Academy'
      },
      {
        path: 'gallery-admin',
        component: GalleryAdminComponent,
        title: 'Media Gallery CMS | Classical Dance Academy'
      },
      {
        path: 'reviews-moderation',
        component: ReviewsModerationComponent,
        title: 'Reviews Moderation | Classical Dance Academy'
      },
      {
        path: 'enquiries-desk',
        component: EnquiriesDeskComponent,
        title: 'Admissions Desk | Classical Dance Academy'
      },
      {
        path: 'users-admin',
        component: UsersAdminComponent,
        canActivate: [superAdminGuard],
        title: 'Users & Roles | Classical Dance Academy'
      },
      {
        path: 'reports',
        component: ReportsAdminComponent,
        title: 'Attendance Reports | Classical Dance Academy'
      },
      {
        path: 'audit-logs',
        component: AuditLogsComponent,
        title: 'Security Audit Logs | Classical Dance Academy'
      },
      {
        path: 'my-classes',
        component: MyClassesInstructorComponent,
        title: 'My Classes | Classical Dance Academy'
      },
      {
        path: 'my-sessions',
        component: MySessionsInstructorComponent,
        title: 'My Teaching Schedule | Classical Dance Academy'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
