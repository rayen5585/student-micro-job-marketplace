import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { NotificationBell } from '../../components/notification-bell/notification-bell';
import { AdminService } from '../../../features/admin/admin.service';
import { CurrentUser } from '../../services/current-user';
import { CommandPalette } from '../../../shared/command-palette/command-palette';
import { AvailabilityService } from '../../services/availability.service';

@Component({
  selector: 'app-client-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NotificationBell, CommandPalette],
  template: `
    <header class="navbar">
      <div class="nav-brand-wrap">
        <a routerLink="/client" class="brand">
          <span class="brand-bolt" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>
            </svg>
          </span>
          <span class="brand-text">Micro<span class="brand-accent">Jobs</span></span>
        </a>
        <span class="brand-badge" [class.admin]="currentUser.isAdmin" [class.client]="currentUser.isClient">{{ roleBadge() }}</span>
      </div>

      <nav class="nav-links desktop-only">
        <a routerLink="/client" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
          <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span>Home</span>
        </a>

        @if (isFreelancer()) {
          <a routerLink="/search" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <span>Browse Gigs</span>
          </a>
          <a routerLink="/jobs" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span>Jobs</span>
          </a>
          <a routerLink="/proposals/mine" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>
            <span>My Proposals</span>
          </a>
        }

        @if (isClient()) {
          <a routerLink="/jobs/new" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            <span>Post a Job</span>
          </a>
          <a routerLink="/jobs" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span>All Jobs</span>
          </a>
          <a routerLink="/search" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <span>Find Talent</span>
          </a>
        }

        @if (isAdmin()) {
          <a routerLink="/jobs" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span>Jobs</span>
          </a>
          <a routerLink="/search" routerLinkActive="active">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <span>Browse Gigs</span>
          </a>
        }

        <a routerLink="/messages" routerLinkActive="active">
          <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>Messages</span>
        </a>
      </nav>

      <div class="nav-actions">
        <!-- Quick Command Palette Trigger (Ctrl+K) -->
        <button type="button" class="btn btn-secondary btn-xs desktop-only-flex" (click)="cmdPalette.open()" title="Quick Command Palette (Ctrl+K)">
          <span>⌘K</span>
        </button>

        <!-- Role-Specific Dashboard Button placed right next to Profile Section -->
        @if (isAdmin()) {
          <a routerLink="/admin/dashboard" routerLinkActive="active-dash" class="nav-dash-link admin desktop-dash" title="Admin Dashboard">
            <svg class="nav-svg dash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
            <span class="dash-text">Admin Dashboard</span>
          </a>
        } @else if (isClient()) {
          <a routerLink="/client/dashboard" routerLinkActive="active-dash" class="nav-dash-link client desktop-dash" title="Client Dashboard">
            <svg class="nav-svg dash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
            <span class="dash-text">Client Dashboard</span>
          </a>
        } @else {
          <a routerLink="/freelancer/dashboard" routerLinkActive="active-dash" class="nav-dash-link freelancer desktop-dash" title="Freelancer Dashboard">
            <svg class="nav-svg dash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span class="dash-text">Freelancer Dashboard</span>
          </a>
        }

        <app-notification-bell />

        <!-- Profile Section -->
        <a routerLink="/profile" class="nav-profile-link desktop-only-flex" routerLinkActive="profile-active" title="My Profile">
          <div class="profile-avatar">{{ userInitial() }}</div>
          <div class="profile-meta">
            <span class="profile-name">{{ userName() }}</span>
            <span class="profile-badge" [class.admin]="currentUser.isAdmin" [class.client]="currentUser.isClient">
              {{ roleLabel() }}
            </span>
          </div>
        </a>

        <button type="button" class="btn-logout desktop-only-flex" (click)="logout()" title="Sign Out">
          <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span>Logout</span>
        </button>

        <!-- Mobile Menu Toggle -->
        <button
          type="button"
          class="mobile-toggle-btn"
          (click)="mobileMenuOpen.set(!mobileMenuOpen())"
          [attr.aria-expanded]="mobileMenuOpen()"
          aria-label="Toggle navigation menu">
          <span class="hamburger-icon" [class.open]="mobileMenuOpen()">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>
    </header>

    <!-- Mobile Responsive Drawer -->
    @if (mobileMenuOpen()) {
      <div class="mobile-drawer" (click)="mobileMenuOpen.set(false)">
        <div class="mobile-drawer-inner" (click)="$event.stopPropagation()">
          <div class="mobile-user-card">
            <div class="profile-avatar">{{ userInitial() }}</div>
            <div class="profile-meta">
              <span class="profile-name">{{ userName() }}</span>
              <span class="profile-badge" [class.admin]="currentUser.isAdmin" [class.client]="currentUser.isClient">
                {{ roleLabel() }}
              </span>
            </div>
            <a routerLink="/profile" class="mobile-profile-btn" (click)="mobileMenuOpen.set(false)">Profile →</a>
          </div>

          <div class="mobile-links">
            <a routerLink="/client" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="mobileMenuOpen.set(false)">🏠 Home</a>
            <a routerLink="/messages" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">💬 Messages & Deliverables</a>

            @if (isFreelancer()) {
              <a routerLink="/freelancer/dashboard" routerLinkActive="active" class="mobile-dash freelancer" (click)="mobileMenuOpen.set(false)">⚡ Freelancer Dashboard</a>
              <a routerLink="/search" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">🔍 Browse Gigs</a>
              <a routerLink="/jobs" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">💼 Jobs</a>
              <a routerLink="/proposals/mine" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">📬 My Proposals</a>
            }

            @if (isClient()) {
              <a routerLink="/client/dashboard" routerLinkActive="active" class="mobile-dash client" (click)="mobileMenuOpen.set(false)">💼 Client Dashboard</a>
              <a routerLink="/jobs/new" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">➕ Post a Job</a>
              <a routerLink="/jobs" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">💼 All Jobs</a>
              <a routerLink="/search" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">🔍 Find Talent</a>
            }

            @if (isAdmin()) {
              <a routerLink="/admin/dashboard" routerLinkActive="active" class="mobile-dash admin" (click)="mobileMenuOpen.set(false)">📊 Admin Dashboard</a>
              <a routerLink="/jobs" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">💼 Jobs</a>
              <a routerLink="/search" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">🔍 Browse Gigs</a>
            }
          </div>

          <button type="button" class="btn-logout mobile-logout" (click)="logout()">
            🚪 Sign Out
          </button>
        </div>
      </div>
    }

    <main class="container page-enter">
      <router-outlet />
    </main>

    <app-command-palette #cmdPalette />
  `,
  styles: `
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      padding: 14px 28px;
      background: rgba(0, 0, 0, 0.92);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid #1e2433;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 4px 25px rgba(0, 0, 0, 0.7);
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
      padding: 3px 9px;
      background: rgba(0, 123, 255, 0.14);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #60a5fa;
      border-radius: 9999px;
    }
    .brand-badge.client {
      background: rgba(56, 189, 248, 0.14);
      border-color: rgba(56, 189, 248, 0.35);
      color: #38bdf8;
    }
    .brand-badge.admin {
      background: rgba(255, 7, 58, 0.14);
      border-color: rgba(255, 7, 58, 0.38);
      color: #ff5c7c;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      background: rgba(13, 17, 26, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 9999px;
      padding: 4px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
    }

    .nav-links a {
      color: #94a3b8;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: -0.01em;
      padding: 7px 15px;
      border-radius: 9999px;
      text-decoration: none;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .nav-links a:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.07);
    }

    .nav-svg {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      opacity: 0.85;
      transition: transform 0.2s ease, opacity 0.2s ease;
    }

    .nav-links a:hover .nav-svg,
    .nav-links a.active .nav-svg {
      opacity: 1;
      color: #60a5fa;
    }

    .nav-links a.active {
      color: #ffffff;
      background: linear-gradient(180deg, rgba(0, 123, 255, 0.32) 0%, rgba(0, 123, 255, 0.16) 100%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2),
                  0 2px 10px rgba(0, 123, 255, 0.28);
    }

    .nav-dash-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 16px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      white-space: nowrap;
      position: relative;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    .nav-dash-link .dash-icon {
      font-size: 14px;
      transition: transform 0.2s ease;
    }
    .nav-dash-link:hover .dash-icon {
      transform: scale(1.18);
    }
    .nav-dash-link .dash-text {
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .nav-dash-link.freelancer {
      color: #ffffff;
      background: linear-gradient(180deg, rgba(0, 123, 255, 0.22) 0%, rgba(0, 123, 255, 0.12) 100%);
      border: 1px solid rgba(0, 123, 255, 0.45);
    }
    .nav-dash-link.freelancer:hover, .nav-dash-link.freelancer.active-dash {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 100%);
      border-color: #389bff;
      color: #ffffff;
      box-shadow: 0 6px 20px rgba(0, 123, 255, 0.55), 0 0 16px rgba(0, 123, 255, 0.35);
      transform: translateY(-2px);
    }

    .nav-dash-link.client {
      color: #ffffff;
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.22) 0%, rgba(56, 189, 248, 0.12) 100%);
      border: 1px solid rgba(56, 189, 248, 0.45);
    }
    .nav-dash-link.client:hover, .nav-dash-link.client.active-dash {
      background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
      border-color: #7dd3fc;
      color: #ffffff;
      box-shadow: 0 6px 20px rgba(56, 189, 248, 0.55), 0 0 16px rgba(56, 189, 248, 0.35);
      transform: translateY(-2px);
    }

    .nav-dash-link.admin {
      color: #ffffff;
      background: linear-gradient(180deg, rgba(255, 7, 58, 0.22) 0%, rgba(255, 7, 58, 0.12) 100%);
      border: 1px solid rgba(255, 7, 58, 0.45);
    }
    .nav-dash-link.admin:hover, .nav-dash-link.admin.active-dash {
      background: linear-gradient(180deg, #ff2654 0%, #FF073A 100%);
      border-color: #ff6b87;
      color: #ffffff;
      box-shadow: 0 6px 20px rgba(255, 7, 58, 0.55), 0 0 16px rgba(255, 7, 58, 0.35);
      transform: translateY(-2px);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .nav-profile-link {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 12px 4px 4px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 9999px;
      text-decoration: none;
      transition: all 0.2s ease;
    }

    .nav-profile-link:hover, .nav-profile-link.profile-active {
      border-color: #007BFF;
      background: #111622;
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.25);
    }

    .profile-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, #007BFF, #0056b3);
      color: #ffffff;
      display: grid;
      place-items: center;
      font-size: 13px;
      font-weight: 800;
      box-shadow: 0 0 10px rgba(0, 123, 255, 0.4);
    }

    .profile-meta {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }

    .profile-name {
      font-size: 12px;
      font-weight: 700;
      color: #f1f5f9;
      max-width: 110px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .profile-badge {
      font-size: 10px;
      font-weight: 700;
      color: #007BFF;
    }

    .profile-badge.client {
      color: #38bdf8;
    }

    .profile-badge.admin {
      color: #FF073A;
    }

    .btn-logout {
      background: rgba(255, 7, 58, 0.08);
      border: 1px solid rgba(255, 7, 58, 0.25);
      color: #ff4d6d;
      font-size: 13px;
      font-weight: 700;
      padding: 7px 16px;
      border-radius: 9999px;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-logout:hover {
      background: linear-gradient(180deg, #ff2654 0%, #FF073A 100%);
      border-color: #ff6b87;
      color: #ffffff;
      box-shadow: 0 4px 18px rgba(255, 7, 58, 0.5), 0 0 14px rgba(255, 7, 58, 0.3);
      transform: translateY(-1.5px);
    }

    /* Page entrance */
    .page-enter {
      animation: fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    /* Mobile Toggle Button */
    .mobile-toggle-btn {
      display: none;
      width: 40px;
      height: 40px;
      padding: 0;
      border-radius: 10px;
      background: #0d121c;
      border: 1px solid #1e283d;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: none;
    }
    .mobile-toggle-btn::after {
      display: none;
    }
    .mobile-toggle-btn:hover {
      background: #141c2c;
      border-color: #007BFF;
      transform: none;
      box-shadow: 0 0 12px rgba(0, 123, 255, 0.25);
    }

    .hamburger-icon {
      width: 18px;
      height: 14px;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .hamburger-icon span {
      display: block;
      height: 2px;
      width: 100%;
      background: #e2e8f0;
      border-radius: 2px;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      transform-origin: center;
    }
    .hamburger-icon.open span:nth-child(1) {
      transform: translateY(6px) rotate(45deg);
      background: #007BFF;
    }
    .hamburger-icon.open span:nth-child(2) {
      opacity: 0;
      transform: scaleX(0);
    }
    .hamburger-icon.open span:nth-child(3) {
      transform: translateY(-6px) rotate(-45deg);
      background: #007BFF;
    }

    /* Mobile Drawer */
    .mobile-drawer {
      position: fixed;
      inset: 68px 0 0 0;
      background: rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(8px);
      z-index: 95;
      animation: fadeIn 0.2s ease both;
    }

    .mobile-drawer-inner {
      background: #070a12;
      border-bottom: 1px solid #1e283d;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.85);
      animation: slideDownFade 0.25s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .mobile-user-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 14px;
    }
    .mobile-profile-btn {
      margin-left: auto;
      font-size: 12px;
      font-weight: 700;
      color: #389bff;
      text-decoration: none;
      padding: 6px 12px;
      background: rgba(0, 123, 255, 0.12);
      border-radius: 8px;
    }

    .mobile-links {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .mobile-links a {
      padding: 12px 14px;
      border-radius: 10px;
      color: #cbd5e1;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      background: #0b0f18;
      border: 1px solid #161d2e;
      transition: all 0.2s ease;
    }
    .mobile-links a.active, .mobile-links a:hover {
      color: #ffffff;
      border-color: rgba(0, 123, 255, 0.45);
      background: rgba(0, 123, 255, 0.12);
    }
    .mobile-links a.mobile-dash.freelancer { border-color: rgba(0, 123, 255, 0.4); color: #389bff; }
    .mobile-links a.mobile-dash.client { border-color: rgba(56, 189, 248, 0.4); color: #38bdf8; }
    .mobile-links a.mobile-dash.admin { border-color: rgba(255, 7, 58, 0.4); color: #ff4d6d; }

    .mobile-logout {
      width: 100%;
      padding: 11px;
      justify-content: center;
    }

    @media (max-width: 1080px) {
      .navbar {
        padding: 12px 18px;
      }
      .desktop-only,
      .desktop-only-flex,
      .desktop-dash {
        display: none !important;
      }
      .mobile-toggle-btn {
        display: inline-flex;
      }
    }
  `,
})
export class ClientLayout implements OnInit {
  private admin = inject(AdminService);
  private router = inject(Router);
  currentUser = inject(CurrentUser);
  mobileMenuOpen = signal(false);
  isAdmin = computed(() => this.currentUser.isAdmin);
  isClient = computed(() => this.currentUser.isClient);
  isFreelancer = computed(() => this.currentUser.isFreelancer);

  brandHomeLink = computed(() => {
    if (this.currentUser.isAdmin) return '/admin/dashboard';
    if (this.currentUser.isClient) return '/client/dashboard';
    return '/freelancer/dashboard';
  });

  roleBadge = computed(() => {
    if (this.currentUser.isAdmin) return 'ADMIN';
    if (this.currentUser.isClient) return 'CLIENT';
    return 'FREELANCER';
  });

  userName = computed(() => {
    if (typeof localStorage !== 'undefined') {
      const name = localStorage.getItem('userName');
      if (name) return name;
      const email = localStorage.getItem('userEmail');
      if (email) return email.split('@')[0];
    }
    return this.currentUser.user?.label.split(' ')[0] ?? 'Student';
  });

  userInitial = computed(() => {
    const name = this.userName();
    return name.charAt(0).toUpperCase();
  });

  roleLabel = computed(() => {
    if (this.currentUser.isAdmin) return '🛡️ Admin';
    if (this.currentUser.isClient) return '💼 Client';
    return '⚡ Freelancer';
  });

  ngOnInit() {
    // Only verify backend if current user is admin
    if (this.currentUser.isAdmin) {
      this.admin.me().subscribe({
        next: (u) => {
          if (u.name && typeof localStorage !== 'undefined') {
            localStorage.setItem('userName', u.name);
          }
        },
        error: () => {}
      });
    }
  }

  logout() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('studentId');
      localStorage.removeItem('userId');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userName');
      localStorage.removeItem('userRole');
    }
    this.router.navigate(['/sign-in']);
  }
}
