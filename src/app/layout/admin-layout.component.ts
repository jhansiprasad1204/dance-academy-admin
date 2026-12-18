import { AccountAvatarComponent } from '../shared/account-avatar.component';
import { AcademyClock } from "../core/academy-clock";
import { Component, inject, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { AdminAuthService } from "../core/auth/admin-auth.service";

@Component({
  selector: "app-admin-layout",
  standalone: true,
  imports: [AccountAvatarComponent, CommonModule, RouterModule],
  template: `
    <div class="admin-shell">
      <!-- Collapsible Sidebar -->
      <aside class="admin-sidebar" [class.mobile-open]="sidebarOpen">
        <div class="sidebar-brand">
          <div class="brand-crest">
            <svg viewBox="0 0 24 24" fill="currentColor" class="crest-icon">
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"
              />
            </svg>
          </div>
          <div class="brand-text">
            <h2>Academy Desk</h2>
            <span class="brand-sub">Management & Faculty</span>
          </div>
          <button class="close-sidebar-btn" (click)="toggleSidebar()">
            &times;
          </button>
        </div>

        <div class="user-badge-bar">
          <app-account-avatar [initials]="userInitials"/>
          <div class="user-info">
            <strong class="user-name">{{ currentUser?.fullName }}</strong>
            <span
              class="badge"
              [class.badge-gold]="isSuperAdmin"
              [class.badge-active]="isAcademyAdmin && !isSuperAdmin"
              [class.badge-info]="isInstructor && !isAcademyAdmin"
            >
              {{ roleDisplayName }}
            </span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <a
            *ngIf="isAcademyAdmin"
            routerLink="/dashboard"
            routerLinkActive="active"
            (click)="closeOnMobile()"
          >
            <span class="icon">📊</span>
            <span>Dashboard</span>
          </a>

          <!-- Faculty Instructor Specific Navigation -->
          <ng-container *ngIf="isInstructor">
            <div class="nav-heading">FACULTY DESK</div>
            <a
              routerLink="/my-classes"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🩰</span>
              <span>My Classes</span>
            </a>
            <a
              routerLink="/my-sessions"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🗓️</span>
              <span>My Teaching Schedule</span>
            </a>
            <a *ngIf="!isAcademyAdmin"
              routerLink="/attendance-marking"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">✅</span>
              <span>Mark Session Attendance</span>
            </a>
          </ng-container>

          <!-- Administrator Modules 2 - 16 -->
          <ng-container *ngIf="isAcademyAdmin">
            <div class="nav-heading">ACADEMIC MANAGEMENT</div>

            <a
              routerLink="/students"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">👥</span>
              <span>M2: Students</span>
            </a>

            <a
              routerLink="/instructors"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">👨‍🏫</span>
              <span>M3: Instructors</span>
            </a>

            <a
              routerLink="/dance-styles"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🎭</span>
              <span>M4: Dance Styles</span>
            </a>

            <a
              routerLink="/batches"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🩰</span>
              <span>M5: Class Batches</span>
            </a>

            <div class="nav-heading">STUDENT PORTAL</div>

            <a
              routerLink="/sessions"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🗓️</span>
              <span>M6: Sessions Timetable</span>
            </a>

            <a
              routerLink="/attendance-marking"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">✅</span>
              <span>M7: Attendance Marking</span>
            </a>

            <a
              routerLink="/certificates-admin"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">📜</span>
              <span>M8: Certificates</span>
            </a>

            <a
              routerLink="/reports"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">📈</span>
              <span>M15: Attendance Reports (CSV)</span>
            </a>

            <div class="nav-heading">PUBLIC WEBSITE</div>
            <a
              routerLink="/events-admin"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🎪</span>
              <span>M9: Events CMS</span>
            </a>

            <a
              routerLink="/content-cms"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">📝</span>
              <span>M10: Website Content</span>
            </a>

            <a
              routerLink="/gallery-admin"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🖼️</span>
              <span>M11: Media Gallery</span>
            </a>

            <a
              routerLink="/reviews-moderation"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">⭐</span>
              <span>M12: Reviews Moderation</span>
            </a>

            <a
              routerLink="/enquiries-desk"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">📬</span>
              <span>M13: Admissions & Enquiries</span>
            </a>

            <!-- Super Admin Restricted -->
            <div class="nav-heading" *ngIf="isSuperAdmin">
              GOVERNANCE & AUDIT
            </div>

            <a
              *ngIf="isSuperAdmin"
              routerLink="/users-admin"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🛡️</span>
              <span>M14: Users & Roles</span>
            </a>

            

            <a
              *ngIf="isSuperAdmin"
              routerLink="/audit-logs"
              routerLinkActive="active"
              (click)="closeOnMobile()"
            >
              <span class="icon">🔍</span>
              <span>M16: System Audit Logs</span>
            </a>
          </ng-container>
        </nav>

        <div class="sidebar-footer">
          @if (activePage()?.refreshData) {
            <button type="button" class="sidebar-refresh" (click)="activePage()?.refreshData?.()" aria-label="Refresh data">
              <span aria-hidden="true">&#8635;</span> Refresh data
            </button>
          }
          <button class="logout-btn" (click)="logout()">
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <!-- Main Shell Area -->
      <div class="admin-main">
        <header class="admin-topbar">
          <button
            class="mobile-toggle"
            (click)="toggleSidebar()"
            aria-label="Toggle Navigation"
          >
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
          </button>

          <div class="topbar-status">
            <span class="system-status-indicator"></span>
            <div class="academy-identity">
              <span class="system-title"
                >Classical Dance Academy ERP Console</span
              >
              <time class="academy-time">{{ clock.display() }}</time>
            </div>
          </div>

          <div class="topbar-actions">
            <a
              href="http://localhost:4200"
              target="_blank"
              rel="noopener noreferrer"
              class="nav-shortcut-link"
              title="Open Public Website"
            >
              🌐 Public Site
            </a>
            <a
              href="http://localhost:4201"
              target="_blank"
              rel="noopener noreferrer"
              class="nav-shortcut-link"
              title="Open Student Portal"
            >
              🎓 Student Portal
            </a>
            
          </div>
        </header>

        <main class="admin-body">
          <router-outlet
            (activate)="activePage.set($event)"
            (deactivate)="activePage.set(null)"
          ></router-outlet>
        </main>
      </div>

      <!-- Backdrop for mobile drawer -->
      <div
        *ngIf="sidebarOpen"
        class="sidebar-backdrop"
        (click)="toggleSidebar()"
      ></div>
    </div>
  `,
  styles: [
    `
      .academy-time {
        display: block;
        font-size: 0.78rem;
        font-variant-numeric: tabular-nums;
        color: #65534b;
        white-space: nowrap;
      }
      @media (max-width: 760px) {
        .refresh-label,
        .academy-identity > span,
        .topbar-welcome .role-chip,
        .topbar-actions a {
          display: none;
        }
        .academy-time {
          font-size: 0.72rem;
        }
      }

      .admin-shell {
        display: flex;
        min-height: 100vh;
        background-color: var(--color-parchment-alt);
      }

      /* Sidebar */
      .admin-sidebar {
        width: 270px;
        background: var(--color-sidebar);
        color: #fdfbf7;
        display: flex;
        flex-direction: column;
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 100;
        transition: transform 0.2s ease-in-out;
        border-right: 1px solid rgba(217, 119, 6, 0.2);
      }

      .sidebar-brand {
        padding: 1.25rem 1rem;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);

        .brand-crest {
          width: 36px;
          height: 36px;
          background: #fef3c7;
          color: #d97706;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;

          .crest-icon {
            width: 22px;
            height: 22px;
          }
        }

        .brand-text {
          h2 {
            font-family: "Cinzel", Georgia, serif;
            font-size: 1.05rem;
            color: #fdfbf7;
            line-height: 1.2;
          }

          .brand-sub {
            font-size: 0.65rem;
            color: #d97706;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
        }

        .close-sidebar-btn {
          display: none;
          margin-left: auto;
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
        }
      }

      .user-badge-bar {
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: rgba(0, 0, 0, 0.2);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);

        .user-avatar {
          width: 38px;
          height: 38px;
          background: #4a0e17;
          color: #fbbf24;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.85rem;
          border: 1px solid rgba(217, 119, 6, 0.4);
        }

        .user-info {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;

          .user-name {
            font-size: 0.825rem;
            color: #f3f4f6;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 170px;
          }

          .badge {
            font-size: 0.65rem;
            padding: 0.1rem 0.4rem;
          }
        }
      }

      .sidebar-nav {
        flex: 1;
        padding: 0.75rem 0.5rem;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 0.2rem;

        .nav-heading {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #9ca3af;
          padding: 0.65rem 0.5rem 0.2rem;
        }

        a {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.55rem 0.75rem;
          border-radius: 6px;
          color: #d1d5db;
          font-size: 0.825rem;
          font-weight: 500;
          transition: all 0.15s;

          .icon {
            font-size: 0.95rem;
          }

          &:hover {
            background: rgba(255, 255, 255, 0.08);
            color: #fbbf24;
          }

          &.active {
            background: #4a0e17;
            color: #ffffff;
            border-left: 3px solid #d97706;
            font-weight: 600;
          }
        }
      }

      .sidebar-refresh {
      width:100%; padding:.55rem; margin-bottom:.45rem; border-radius:6px;
      border:1px solid #ffffff40; background:transparent; color:inherit; cursor:pointer;
    }
    .sidebar-refresh:hover { background:#ffffff16; }
    .sidebar-footer {
        padding: 0.75rem;
        border-top: 1px solid rgba(255, 255, 255, 0.08);

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: transparent;
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;

          &:hover {
            background: rgba(239, 68, 68, 0.15);
          }
        }
      }

      /* Main Area */
      .admin-main {
        flex: 1;
        margin-left: 270px;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .admin-topbar {
        height: 60px;
        background: #ffffff;
        border-bottom: 1px solid var(--color-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 1.5rem;
        position: sticky;
        top: 0;
        z-index: 50;

        .mobile-toggle {
          display: none;
          flex-direction: column;
          gap: 4px;
          background: none;
          border: none;
          cursor: pointer;

          .bar {
            width: 22px;
            height: 2px;
            background: #1f2937;
          }
        }

        .topbar-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;

          .system-status-indicator {
            width: 8px;
            height: 8px;
            background: #10b981;
            border-radius: 50%;
          }

          .system-title {
            font-size: 0.875rem;
            font-weight: 600;
            color: #374151;
          }
        }

        .topbar-actions {
          display: flex;
          align-items: center;
          gap: 1rem;

          .nav-shortcut-link {
            font-size: 0.8rem;
            color: #6b7280;
            font-weight: 500;

            &:hover {
              color: #4a0e17;
            }
          }
        }
      }

      .admin-body {
        flex: 1;
        padding: 1.75rem 1.5rem;
        max-width: 1440px;
        width: 100%;
        margin: 0 auto;
      }

      /* Mobile Responsive */
      @media (max-width: 1024px) {
        .admin-sidebar {
          transform: translateX(-100%);
        }

        .admin-sidebar.mobile-open {
          transform: translateX(0);
        }

        .sidebar-brand .close-sidebar-btn {
          display: block;
        }

        .admin-main {
          margin-left: 0;
        }

        .admin-topbar .mobile-toggle {
          display: flex;
        }

        .sidebar-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 90;
        }
      }
    `,
  ],
})
export class AdminLayoutComponent {
  readonly activePage = signal<{ refreshData?: () => void } | null>(null);
  readonly clock = inject(AcademyClock);
  private authService = inject(AdminAuthService);

  sidebarOpen = false;

  get currentUser() {
    return this.authService.currentUser();
  }

  get isSuperAdmin(): boolean {
    return this.authService.isSuperAdmin();
  }

  get isAcademyAdmin(): boolean {
    return this.authService.isAcademyAdmin();
  }

  get isInstructor(): boolean {
    return this.authService.isInstructor();
  }

  get roleDisplayName(): string {
    if (this.isSuperAdmin) return "SUPER ADMIN";
    if (this.isAcademyAdmin) return "ACADEMY ADMIN";
    return "GURU / FACULTY";
  }

  get userInitials(): string {
    const name = this.currentUser?.fullName || "AD";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeOnMobile(): void {
    this.sidebarOpen = false;
  }

  logout(): void {
    this.authService.logout();
  }
}
