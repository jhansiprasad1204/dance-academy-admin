import { Routes } from '@angular/router';
import { adminAuthGuard, adminAuthMatchGuard, staffRoleGuard, staffRoleMatchGuard } from './core/auth/admin-auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/admin-login.component').then(m => m.AdminLoginComponent),
    title: 'Staff & Faculty Sign In | Classical Dance Academy'
  },
  {
    path: '',
    loadComponent: () => import('./layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canMatch: [adminAuthMatchGuard],
    canActivate: [adminAuthGuard],
    canActivateChild: [staffRoleGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
        title: 'Operations Dashboard | Classical Dance Academy'
      },
      {
        path: 'students',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/students/student-management.component').then(m => m.StudentManagementComponent),
        title: 'Student Directory | Classical Dance Academy'
      },
      {
        path: 'instructors',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/instructors/instructor-management.component').then(m => m.InstructorManagementComponent),
        title: 'Faculty Roster | Classical Dance Academy'
      },
      {
        path: 'dance-styles',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/dance-styles/dance-styles-management.component').then(m => m.DanceStylesManagementComponent),
        title: 'Dance Styles CMS | Classical Dance Academy'
      },
      {
        path: 'batches',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/batches/batch-management.component').then(m => m.BatchManagementComponent),
        title: 'Class Batches | Classical Dance Academy'
      },
      {
        path: 'sessions',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/sessions/timetable-sessions.component').then(m => m.TimetableSessionsComponent),
        title: 'Session Timetable | Classical Dance Academy'
      },
      {
        path: 'attendance-marking',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/attendance/attendance-marking.component').then(m => m.AttendanceMarkingComponent),
        title: 'Attendance Marking | Classical Dance Academy'
      },
      {
        path: 'certificates-admin',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/certificates/certificates-admin.component').then(m => m.CertificatesAdminComponent),
        title: 'Certificates Admin | Classical Dance Academy'
      },
      {
        path: 'events-admin',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/events/events-admin.component').then(m => m.EventsAdminComponent),
        title: 'Events CMS | Classical Dance Academy'
      },
      {
        path: 'content-cms',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/cms/content-cms.component').then(m => m.ContentCmsComponent),
        title: 'Website Content CMS | Classical Dance Academy'
      },
      {
        path: 'gallery-admin',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/gallery/gallery-admin.component').then(m => m.GalleryAdminComponent),
        title: 'Media Gallery CMS | Classical Dance Academy'
      },
      {
        path: 'reviews-moderation',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/reviews/reviews-moderation.component').then(m => m.ReviewsModerationComponent),
        title: 'Reviews Moderation | Classical Dance Academy'
      },
      {
        path: 'enquiries-desk',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/enquiries/enquiries-desk.component').then(m => m.EnquiriesDeskComponent),
        title: 'Admissions Desk | Classical Dance Academy'
      },
      {
        path: 'users-admin',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/users/users-admin.component').then(m => m.UsersAdminComponent),
        title: 'Users & Roles | Classical Dance Academy'
      },
      {
        path: 'reports',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/reports/reports-admin.component').then(m => m.ReportsAdminComponent),
        title: 'Attendance Reports | Classical Dance Academy'
      },
      {
        path: 'audit-logs',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/audit-logs/audit-logs.component').then(m => m.AuditLogsComponent),
        title: 'Security Audit Logs | Classical Dance Academy'
      },
      {
        path: 'my-classes',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/faculty-desk/my-classes.component').then(m => m.MyClassesInstructorComponent),
        title: 'My Classes | Classical Dance Academy'
      },
      {
        path: 'my-sessions',
        canMatch: [staffRoleMatchGuard],
        loadComponent: () => import('./features/faculty-desk/my-sessions.component').then(m => m.MySessionsInstructorComponent),
        title: 'My Teaching Schedule | Classical Dance Academy'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
