import { Component, signal } from '@angular/core';
import { DEV_USERS } from '../../core/current-user';

@Component({
  selector: 'app-user-switch',
  template: `
    <div class="user-switch-wrap">
      <span class="user-label">Role:</span>
      <select class="user-select" (change)="setUser($any($event.target).value)">
        <option value="" [selected]="!currentUser()">-- Switch User --</option>
        @for (u of users; track u.id) {
          <option [value]="u.id" [selected]="currentUser() === u.id">{{ u.label }}</option>
        }
      </select>
    </div>
  `,
  styles: `
    .user-switch-wrap {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #0d1017;
      border: 1px solid #1e2433;
      padding: 4px 8px;
      border-radius: 10px;
    }
    .user-label {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .user-select {
      background: transparent;
      border: none;
      color: #cbd5e1;
      font-size: 13px;
      font-weight: 600;
      padding: 3px 6px;
      cursor: pointer;
      outline: none;
      border-radius: 6px;
    }
    .user-select:focus {
      color: #007BFF;
    }
    .user-select option {
      background: #0e121a;
      color: #ffffff;
    }
  `,
})
export class UserSwitch {
  users = DEV_USERS;

  currentUser = signal(typeof localStorage !== 'undefined' ? (localStorage.getItem('userId') ?? '') : '');

  setUser(id: string) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('userId', id);
    }
    this.currentUser.set(id);
    if (typeof location !== 'undefined') {
      location.reload();
    }
  }
}
