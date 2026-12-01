import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AdminService } from '../../../features/admin/admin.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="logo">⚡</span>
          <div>
            <strong>Micro-Jobs</strong>
            <small>Admin Portal</small>
          </div>
        </div>

        <span class="section">CONTROL PANEL</span>
        <nav>
          <a routerLink="/admin/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">📊 Executive Overview</a>
          <a routerLink="/admin/users" routerLinkActive="active">👥 Users Management</a>
          <a routerLink="/admin/jobs" routerLinkActive="active">💼 Jobs Management</a>
          <a routerLink="/admin/proposals" routerLinkActive="active">📬 Proposals Management</a>
          <a routerLink="/admin/payments" routerLinkActive="active">💳 Escrow & Payments</a>
          <a routerLink="/admin/categories" routerLinkActive="active">🏷️ Categories & Domains</a>
          <a routerLink="/admin/reports" routerLinkActive="active">🛡️ Reports & Health</a>
        </nav>

        <div class="clock">
          <b>{{ time() }}</b>
          <small>System Clock (UTC+1)</small>
        </div>

        <a routerLink="/client" class="exit">⎋ Back to Marketplace</a>
      </aside>

      <div class="main">
        <header class="topbar">
          <div class="hello">
            <h1>Hi, {{ name() }}! Welcome back.</h1>
            <small>Platform monitoring, user permissions, escrow protection, and content moderation.</small>
          </div>

          <div class="admin-profile-pill">
            <span class="avatar">{{ initial() }}</span>
            <div class="pill-meta">
              <strong class="pill-name">{{ name() }}</strong>
              <span class="pill-badge">🛡️ Super Admin</span>
            </div>
          </div>
        </header>

        <section class="content">
          <router-outlet />
        </section>
      </div>
    </div>
  `,
  styles: `
    .shell {
      --bg: #000000;
      --card: #0d1017;
      --text: #f3f4f6;
      --muted: #94a3b8;
      --border: #1e2433;
      --primary: #007BFF;
      --primary-dark: #0062cc;
      --accent: #FF073A;
      display: grid;
      grid-template-columns: 260px 1fr;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
      gap: 20px;
      padding: 20px;
      font-family: inherit;
    }
    @media (max-width: 900px) { .shell { grid-template-columns: 1fr; } }

    .sidebar {
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 20px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
    }
    .brand {
      display: flex; align-items: center; gap: 12px;
      background: rgba(0, 123, 255, 0.08); border: 1px solid rgba(0, 123, 255, 0.25);
      border-radius: 14px; padding: 12px 16px;
    }
    .brand small { display: block; color: #389bff; font-size: 11px; font-weight: 700; }
    .logo {
      width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center;
      background: #007BFF; color: #fff; font-size: 18px; font-weight: 800;
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.5);
    }
    .section {
      font-size: 10px; letter-spacing: 1px; color: #389bff; font-weight: 800;
      background: rgba(0, 123, 255, 0.12); align-self: flex-start; padding: 3px 8px; border-radius: 6px;
    }
    nav { display: flex; flex-direction: column; gap: 8px; }
    nav a {
      color: #94a3b8; background: transparent;
      padding: 12px 16px; border-radius: 12px; border-left: 3px solid transparent;
      transition: all 0.2s ease; font-weight: 600; font-size: 14px;
      text-decoration: none;
    }
    nav a:hover { background: rgba(255, 255, 255, 0.05); color: #ffffff; transform: translateX(3px); }
    nav a.active { background: rgba(0, 123, 255, 0.15); border-left-color: #007BFF; color: #389bff; }
    .clock {
      margin-top: auto; background: #0c0f16; border: 1px solid #1a202c; border-radius: 12px; padding: 14px;
      font-family: 'Consolas', monospace; color: #389bff;
    }
    .clock b { font-size: 22px; display: block; }
    .clock small { color: #64748b; font-size: 11px; }
    .exit {
      background: rgba(255, 7, 58, 0.12); border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60; text-align: center;
      padding: 12px; border-radius: 12px; font-weight: 700; font-size: 13px;
      text-decoration: none; transition: all 0.2s ease;
    }
    .exit:hover { background: #FF073A; color: #ffffff; box-shadow: 0 0 16px rgba(255, 7, 58, 0.4); }

    .main { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      background: #080a0f; border: 1px solid #1e2433;
      border-radius: 18px; padding: 16px 24px;
    }
    .hello { flex: 1; min-width: 220px; }
    .hello h1 { margin: 0 0 4px; font-size: 20px; }
    .hello small { color: var(--muted); }

    .admin-profile-pill {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #0d1017;
      border: 1px solid #1e2433;
      padding: 6px 14px 6px 6px;
      border-radius: 9999px;
    }

    .pill-meta {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }

    .pill-name {
      font-size: 13px;
      font-weight: 700;
      color: #ffffff;
    }

    .pill-badge {
      font-size: 10px;
      font-weight: 800;
      color: #FF073A;
      letter-spacing: 0.04em;
    }

    .avatar {
      width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center;
      background: linear-gradient(135deg, #007BFF, #0056b3); font-weight: 800; color: #fff;
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.4);
    }
    .content { min-width: 0; }
  `,
})
export class AdminLayout implements OnInit, OnDestroy {
  private admin = inject(AdminService);

  name = signal('Rayen Admin');
  initial = computed(() => this.name().charAt(0).toUpperCase());
  time = signal(this.now());
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    if (typeof window === 'undefined') return;
    const storedName = localStorage.getItem('userName');
    if (storedName) {
      this.name.set(storedName);
    }
    this.admin.me().subscribe({
      next: (u) => {
        if (u && u.name) {
          this.name.set(u.name);
        }
      },
    });
    this.timer = setInterval(() => this.time.set(this.now()), 1000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private now() {
    return new Date().toLocaleTimeString('en-GB');
  }
}
