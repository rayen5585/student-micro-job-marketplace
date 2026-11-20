import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { UserSwitch } from '../../../shared/user-switch/user-switch';
import { NotificationBell } from '../../notification-bell/notification-bell';
import { AdminService } from '../../../features/admin/admin.service';
import { CurrentUser } from '../../current-user';

@Component({
  selector: 'app-client-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, UserSwitch, NotificationBell],
  template: `
    <header class="navbar">
      <div class="nav-brand-wrap">
        <a routerLink="/client" class="brand">
          <span class="brand-bolt">⚡</span>
          <span class="brand-text">Micro<span class="brand-accent">Jobs</span></span>
        </a>
        <span class="brand-badge">STUDENT</span>
      </div>

      <nav class="nav-links">
        <a routerLink="/client" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">🏠 Home</a>
        <a routerLink="/search" routerLinkActive="active">🔍 Browse Gigs</a>
        <a routerLink="/jobs" routerLinkActive="active">💼 Jobs</a>
        <a routerLink="/proposals/mine" routerLinkActive="active">📬 My Proposals</a>
        <a routerLink="/profile" routerLinkActive="active">👤 Profile</a>
        @if (isAdmin()) {
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="admin-link">📊 Admin Dashboard</a>
        }
      </nav>

      <div class="nav-actions">
        <app-notification-bell />
        <app-user-switch />
        <button type="button" class="btn-logout" (click)="logout()" title="Sign Out">
          🚪 Logout
        </button>
      </div>
    </header>

    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: `
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      padding: 14px 28px;
      background: rgba(0, 0, 0, 0.88);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid #1e2433;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
    }

    .nav-brand-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.03em;
    }

    .brand-bolt {
      color: #007BFF;
      font-size: 22px;
      filter: drop-shadow(0 0 8px rgba(0, 123, 255, 0.7));
    }

    .brand-accent {
      color: #FF073A;
      text-shadow: 0 0 10px rgba(255, 7, 58, 0.4);
    }

    .brand-badge {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 2px 8px;
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      border-radius: 9999px;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .nav-links a {
      color: #94a3b8;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 14px;
      border-radius: 8px;
      text-decoration: none;
      transition: all 0.2s ease;
      position: relative;
    }

    .nav-links a:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.06);
    }

    .nav-links a.active {
      color: #007BFF;
      background: rgba(0, 123, 255, 0.12);
      box-shadow: inset 0 0 0 1px rgba(0, 123, 255, 0.3);
    }

    .admin-link {
      color: #FF073A !important;
      background: rgba(255, 7, 58, 0.12) !important;
      border: 1px solid rgba(255, 7, 58, 0.3);
    }

    .admin-link:hover {
      background: rgba(255, 7, 58, 0.2) !important;
      box-shadow: 0 0 12px rgba(255, 7, 58, 0.35);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .btn-logout {
      background: rgba(255, 7, 58, 0.1);
      border: 1px solid rgba(255, 7, 58, 0.3);
      color: #ff3b60;
      font-size: 13px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 8px;
      cursor: pointer;
      box-shadow: none;
      transition: all 0.2s ease;
    }

    .btn-logout:hover {
      background: #FF073A;
      color: #ffffff;
      box-shadow: 0 0 15px rgba(255, 7, 58, 0.4);
      transform: translateY(-1px);
    }

    @media (max-width: 900px) {
      .navbar {
        flex-direction: column;
        align-items: stretch;
        padding: 14px 18px;
        gap: 14px;
      }
      .nav-links {
        overflow-x: auto;
        padding-bottom: 4px;
      }
      .nav-actions {
        justify-content: flex-end;
      }
    }
  `,
})
export class ClientLayout implements OnInit {
  private admin = inject(AdminService);
  private router = inject(Router);
  currentUser = inject(CurrentUser);
  isAdmin = signal(false);

  ngOnInit() {
    if (typeof window === 'undefined') return;
    if (this.currentUser.isAdmin) {
      this.isAdmin.set(true);
    }
    this.admin.me().subscribe({
      next: () => this.isAdmin.set(true),
      error: () => {
        if (!this.currentUser.isAdmin) {
          this.isAdmin.set(false);
        }
      },
    });
  }

  logout() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('studentId');
      localStorage.removeItem('userId');
    }
    this.router.navigate(['/sign-in']);
  }
}
