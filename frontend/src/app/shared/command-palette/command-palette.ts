import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CurrentUser } from '../../core/services/current-user';

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  icon: string;
  route: string;
  roles?: ('admin' | 'client' | 'freelancer')[];
}

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (isOpen()) {
      <div class="cmd-backdrop" (click)="close()">
        <div class="cmd-modal" (click)="$event.stopPropagation()">
          <div class="cmd-search-row">
            <svg class="cmd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              class="cmd-input"
              [(ngModel)]="query"
              placeholder="Jump to page, dashboard, or action... (Esc to close)"
              autofocus />
            <kbd class="cmd-kbd">ESC</kbd>
          </div>

          <div class="cmd-list">
            @if (filteredItems().length === 0) {
              <div class="cmd-empty">No matching commands found.</div>
            } @else {
              @for (item of filteredItems(); track item.id; let idx = $index) {
                <button
                  type="button"
                  class="cmd-item"
                  [class.selected]="idx === activeIndex()"
                  (mouseenter)="activeIndex.set(idx)"
                  (click)="execute(item)">
                  <span class="cmd-item-icon">{{ item.icon }}</span>
                  <div class="cmd-item-text">
                    <strong>{{ item.label }}</strong>
                    <small>{{ item.hint }}</small>
                  </div>
                  <span class="cmd-enter">↵</span>
                </button>
              }
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .cmd-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.78);
      backdrop-filter: blur(8px);
      z-index: 1200;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 90px 16px 16px;
      animation: fadeIn 0.16s ease both;
    }
    .cmd-modal {
      width: 100%;
      max-width: 560px;
      background: #080b12;
      border: 1px solid rgba(0, 123, 255, 0.35);
      border-radius: 18px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85), 0 0 36px rgba(0, 123, 255, 0.18);
      overflow: hidden;
      animation: modalPopIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .cmd-search-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      border-bottom: 1px solid #1a2233;
      background: #0b0f18;
    }
    .cmd-search-icon {
      width: 18px;
      height: 18px;
      color: #389bff;
      flex-shrink: 0;
    }
    .cmd-input {
      flex: 1;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      color: #ffffff;
      font-size: 14.5px;
      padding: 4px 0 !important;
      outline: none;
    }
    .cmd-kbd {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      background: #141c2c;
      border: 1px solid #263147;
      border-radius: 6px;
      padding: 3px 7px;
    }
    .cmd-list {
      max-height: 360px;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .cmd-item {
      width: 100%;
      background: transparent !important;
      border: 1px solid transparent !important;
      box-shadow: none !important;
      padding: 10px 14px !important;
      border-radius: 11px !important;
      display: flex;
      align-items: center;
      gap: 12px;
      text-align: left;
      justify-content: flex-start;
      color: #cbd5e1;
      cursor: pointer;
    }
    .cmd-item::after { display: none; }
    .cmd-item:hover, .cmd-item.selected {
      background: rgba(0, 123, 255, 0.14) !important;
      border-color: rgba(0, 123, 255, 0.35) !important;
      color: #ffffff;
      transform: none !important;
    }
    .cmd-item-icon {
      font-size: 18px;
      width: 28px;
      text-align: center;
    }
    .cmd-item-text {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .cmd-item-text strong {
      font-size: 13.5px;
      color: #ffffff;
    }
    .cmd-item-text small {
      font-size: 11.5px;
      color: #64748b;
    }
    .cmd-enter {
      font-size: 12px;
      color: #60a5fa;
      opacity: 0.7;
    }
    .cmd-empty {
      padding: 28px;
      text-align: center;
      color: #64748b;
      font-size: 13px;
    }
  `
})
export class CommandPalette {
  private router = inject(Router);
  private currentUser = inject(CurrentUser);

  isOpen = signal(false);
  query = signal('');
  activeIndex = signal(0);

  private allCommands: CommandItem[] = [
    { id: 'home', label: 'Home Page', hint: 'Marketplace overview & highlights', icon: '🏠', route: '/client' },
    { id: 'freelancer-dash', label: 'Freelancer Dashboard', hint: 'Proposals, earnings, portfolio & stats', icon: '⚡', route: '/freelancer/dashboard', roles: ['freelancer'] },
    { id: 'client-dash', label: 'Client Dashboard', hint: 'Jobs, candidates, milestones & Escrow', icon: '💼', route: '/client/dashboard', roles: ['client'] },
    { id: 'admin-dash', label: 'Admin Dashboard', hint: 'Platform analytics, users & disputes', icon: '📊', route: '/admin/dashboard', roles: ['admin'] },
    { id: 'search', label: 'Browse Gigs & Find Talent', hint: 'Search micro-jobs or verified freelancers', icon: '🔍', route: '/search' },
    { id: 'jobs', label: 'Jobs Directory', hint: 'View all available or posted jobs', icon: '📋', route: '/jobs' },
    { id: 'post-job', label: 'Post a New Micro-Job', hint: 'Publish a task and hire students', icon: '➕', route: '/jobs/new', roles: ['client', 'admin'] },
    { id: 'proposals', label: 'My Proposals', hint: 'Track submitted bids & statuses', icon: '📬', route: '/proposals/mine', roles: ['freelancer'] },
    { id: 'messages', label: 'Messages & Deliverables', hint: 'Unified chat inbox & file attachments', icon: '💬', route: '/messages' },
    { id: 'profile', label: 'My Profile & Referrals', hint: 'Badges, skill quiz, availability & bio', icon: '👤', route: '/profile' }
  ];

  filteredItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    const role = this.currentUser.isAdmin ? 'admin' : this.currentUser.isClient ? 'client' : 'freelancer';
    return this.allCommands
      .filter(c => !c.roles || c.roles.includes(role))
      .filter(c => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  });

  open(): void {
    this.query.set('');
    this.activeIndex.set(0);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  execute(item: CommandItem): void {
    this.close();
    this.router.navigate([item.route]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.isOpen()) this.close();
      else this.open();
      return;
    }
    if (!this.isOpen()) return;

    if (event.key === 'Escape') {
      this.close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      const max = this.filteredItems().length - 1;
      this.activeIndex.update(i => (i < max ? i + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const max = this.filteredItems().length - 1;
      this.activeIndex.update(i => (i > 0 ? i - 1 : max));
    } else if (event.key === 'Enter') {
      const item = this.filteredItems()[this.activeIndex()];
      if (item) {
        event.preventDefault();
        this.execute(item);
      }
    }
  }
}
