import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { SocialService } from '../../../features/proposals/social.service';
import { AppNotification } from '../../../features/proposals/proposal.model';

@Component({
  selector: 'app-notification-bell',
  imports: [DatePipe],
  template: `
    <div class="bell">
      <button type="button" class="bell-btn" (click)="toggle()" title="Notifications">
        🔔
        @if (unread() > 0) {
          <span class="count">{{ unread() }}</span>
        }
      </button>

      @if (open()) {
        <div class="panel">
          <div class="head">
            <div class="head-title">
              <strong>Notifications</strong>
              @if (unread() > 0) {
                <span class="unread-pill">{{ unread() }} new</span>
              }
            </div>
            @if (unread() > 0) {
              <button class="link-btn" (click)="readAll()">Mark all read</button>
            }
          </div>

          <div class="list">
            @for (n of items(); track n.id) {
              <div class="item" [class.unread]="!n.isRead" (click)="go(n)">
                <div class="dot-indicator" [class.active]="!n.isRead"></div>
                <div class="item-content">
                  <span class="item-msg">{{ n.message }}</span>
                  <small class="item-date">{{ n.createdAt | date: 'short' }}</small>
                </div>
              </div>
            }
            @if (items().length === 0) {
              <div class="empty-state">
                <span>🔕</span>
                <p>No notifications yet</p>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .bell {
      position: relative;
    }

    .bell-btn {
      position: relative;
      background: #0d1017;
      border: 1px solid #1e2433;
      color: #ffffff;
      padding: 7px 12px;
      border-radius: 10px;
      cursor: pointer;
      font-size: 15px;
      box-shadow: none;
      transition: all 0.2s ease;
    }

    .bell-btn:hover {
      background: #141824;
      border-color: #007BFF;
      box-shadow: 0 0 12px rgba(0, 123, 255, 0.25);
    }

    .count {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #FF073A;
      color: #ffffff;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      min-width: 18px;
      height: 18px;
      display: grid;
      place-items: center;
      padding: 0 4px;
      box-shadow: 0 0 10px rgba(255, 7, 58, 0.7);
      animation: pulse-glow 2s infinite ease-in-out;
    }

    @keyframes pulse-glow {
      0%, 100% { box-shadow: 0 0 8px rgba(255, 7, 58, 0.6); }
      50% { box-shadow: 0 0 16px rgba(255, 7, 58, 0.9); }
    }

    .panel {
      position: absolute;
      right: 0;
      top: 48px;
      width: 340px;
      max-height: 440px;
      display: flex;
      flex-direction: column;
      background: #0e121a;
      border: 1px solid #1e2433;
      border-radius: 16px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.75), 0 0 25px rgba(0, 123, 255, 0.15);
      z-index: 1000;
      overflow: hidden;
    }

    .head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 18px;
      border-bottom: 1px solid #1e2433;
      background: #080a0f;
    }

    .head-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #ffffff;
      font-size: 14px;
    }

    .unread-pill {
      font-size: 10px;
      font-weight: 800;
      background: rgba(255, 7, 58, 0.15);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #FF073A;
      padding: 1px 6px;
      border-radius: 9999px;
    }

    .link-btn {
      background: none;
      border: none;
      color: #007BFF;
      font-size: 12px;
      font-weight: 600;
      padding: 0;
      cursor: pointer;
      box-shadow: none;
    }

    .link-btn:hover {
      color: #389bff;
      text-decoration: underline;
      background: none;
      box-shadow: none;
      transform: none;
    }

    .list {
      overflow-y: auto;
      max-height: 380px;
    }

    .item {
      padding: 12px 16px;
      display: flex;
      gap: 12px;
      cursor: pointer;
      border-bottom: 1px solid #161b26;
      transition: background 0.15s ease;
    }

    .item:hover {
      background: rgba(255, 255, 255, 0.04);
    }

    .item.unread {
      background: rgba(0, 123, 255, 0.06);
    }

    .dot-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: transparent;
      margin-top: 5px;
      flex: none;
    }

    .dot-indicator.active {
      background: #007BFF;
      box-shadow: 0 0 8px rgba(0, 123, 255, 0.8);
    }

    .item-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .item-msg {
      font-size: 13px;
      color: #cbd5e1;
      line-height: 1.4;
      word-break: break-word;
    }

    .item.unread .item-msg {
      color: #ffffff;
      font-weight: 600;
    }

    .item-date {
      color: #64748b;
      font-size: 11px;
    }

    .empty-state {
      padding: 32px 16px;
      text-align: center;
      color: #64748b;
      font-size: 13px;
    }

    .empty-state span {
      font-size: 24px;
      display: block;
      margin-bottom: 8px;
    }
  `,
})
export class NotificationBell implements OnInit, OnDestroy {
  private social = inject(SocialService);
  private router = inject(Router);

  items = signal<AppNotification[]>([]);
  unread = signal(0);
  open = signal(false);
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    if (typeof window === 'undefined') return;
    this.load();
    this.timer = setInterval(() => this.load(), 15000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  load() {
    if (typeof localStorage === 'undefined') return;
    if (!localStorage.getItem('userId') && !localStorage.getItem('studentId')) return;
    this.social.notifications().subscribe({
      next: (r) => {
        this.items.set(r.items);
        this.unread.set(r.unread);
      },
      error: () => {},
    });
  }

  toggle() {
    this.open.update((v) => !v);
    if (this.open()) this.load();
  }

  go(n: AppNotification) {
    this.open.set(false);
    if (!n.isRead) this.social.markRead(n.id).subscribe(() => this.load());
    if (n.link) this.router.navigateByUrl(n.link);
  }

  readAll() {
    this.social.markAllRead().subscribe(() => this.load());
  }
}
