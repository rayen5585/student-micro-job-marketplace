import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../admin.service';
import { AdminUser, UserRole, UserStatus } from '../admin.model';

@Component({
  selector: 'app-admin-users',
  imports: [DatePipe, FormsModule],
  template: `
    <div class="users-page">
      <div class="head">
        <div>
          <h2>👥 Platform Users ({{ filteredUsers().length }})</h2>
          <p class="sub">Manage student accounts, modify roles, and moderate access.</p>
        </div>
        <div class="filters">
          <input type="text" [(ngModel)]="search" placeholder="🔍 Search name or email..." class="search-box" />
          <select [(ngModel)]="roleFilter" class="select-box">
            <option value="">All Roles</option>
            <option value="client">Clients</option>
            <option value="freelancer">Freelancers</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      @if (error()) { <div class="alert error">{{ error() }}</div> }
      @if (success()) { <div class="alert success">{{ success() }}</div> }

      <div class="table-card">
        <table class="custom-admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (u of filteredUsers(); track u.id) {
              <tr>
                <td>#{{ u.id }}</td>
                <td>
                  <div class="user-row">
                    <span class="user-avatar">{{ u.name.charAt(0).toUpperCase() }}</span>
                    <strong>{{ u.name }}</strong>
                  </div>
                </td>
                <td>{{ u.email }}</td>
                <td>
                  <select [value]="u.role" (change)="changeRole(u, $any($event.target).value)" class="role-select"
                          [disabled]="u.email === 'rayenkh683@gmail.com'">
                    <option value="client">Client</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                  <span class="status-pill" [class.suspended]="u.status === 'suspended'">
                    {{ u.status === 'suspended' ? 'Suspended' : 'Active' }}
                  </span>
                </td>
                <td>{{ u.createdAt | date: 'mediumDate' }}</td>
                <td>
                  <div class="actions">
                    @if (u.email !== 'rayenkh683@gmail.com') {
                      <button class="btn-suspend" (click)="toggleStatus(u)">
                        {{ u.status === 'suspended' ? 'Activate' : 'Suspend' }}
                      </button>
                      <button class="danger" (click)="remove(u)">Delete</button>
                    } @else {
                      <span class="admin-shield">🛡️ Protected</span>
                    }
                  </div>
                </td>
              </tr>
            }
            @if (filteredUsers().length === 0) {
              <tr>
                <td colspan="7" class="empty">No matching users found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .users-page { display: flex; flex-direction: column; gap: 20px; }
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
    .head h2 { margin: 0 0 4px; font-size: 22px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 13px; }
    .filters { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .search-box, .select-box {
      background: #080a0f; border: 1px solid #1e2433; color: #ffffff; padding: 8px 14px; border-radius: 10px; font-size: 13px; outline: none;
    }
    .search-box:focus, .select-box:focus { border-color: #007BFF; }
    .alert { padding: 12px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; }
    .alert.error { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.4); color: #ff3b60; }
    .alert.success { background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; }
    .table-card { background: #080b12 !important; border: 1px solid #1a2233 !important; border-radius: 16px; padding: 0; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6); }
    .custom-admin-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; background: #080b12 !important; color: #cbd5e1 !important; margin: 0; }
    .custom-admin-table th { padding: 14px 16px; background: #0e1420 !important; color: #94a3b8 !important; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #1e2433 !important; }
    .custom-admin-table td { padding: 14px 16px; background: #080b12 !important; border-bottom: 1px solid #141c2a !important; color: #cbd5e1 !important; }
    .custom-admin-table tr:hover td { background: rgba(0, 123, 255, 0.06) !important; color: #ffffff !important; }
    .user-row { display: flex; align-items: center; gap: 10px; }
    .user-avatar { width: 28px; height: 28px; border-radius: 50%; background: #007BFF; color: #ffffff; display: grid; place-items: center; font-weight: 800; font-size: 12px; }
    .role-select { background: #05070a; border: 1px solid #1e2433; color: #389bff; font-weight: 700; padding: 5px 10px; border-radius: 6px; outline: none; }
    .status-pill { font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px; background: rgba(16, 185, 129, 0.15); color: #10b981; }
    .status-pill.suspended { background: rgba(255, 7, 58, 0.15); color: #ff3b60; }
    .actions { display: flex; gap: 8px; align-items: center; }
    .btn-suspend { background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; }
    .danger { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.35); color: #ff3b60; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; }
    .danger:hover { background: #FF073A; color: #ffffff; }
    .admin-shield { font-size: 11px; font-weight: 800; color: #f59e0b; }
    .empty { text-align: center; padding: 28px; color: #64748b; }
  `,
})
export class AdminUsers implements OnInit {
  private service = inject(AdminService);
  users = signal<AdminUser[]>([]);
  error = signal('');
  success = signal('');

  search = '';
  roleFilter = '';

  filteredUsers = computed(() => {
    let list = this.users();
    if (this.roleFilter) {
      list = list.filter((u) => u.role === this.roleFilter);
    }
    if (this.search.trim()) {
      const q = this.search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    return list;
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.users().subscribe({
      next: (d) => this.users.set(d),
      error: (err) => this.error.set(err.error?.message ?? 'Failed to load users'),
    });
  }

  changeRole(u: AdminUser, role: UserRole) {
    this.error.set('');
    this.service.setRole(u.id, role).subscribe({
      next: () => {
        this.success.set(`Updated role for ${u.name} to ${role}`);
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Action failed');
        this.load();
      },
    });
  }

  toggleStatus(u: AdminUser) {
    const nextStatus: UserStatus = u.status === 'suspended' ? 'active' : 'suspended';
    this.service.setStatus(u.id, nextStatus).subscribe({
      next: () => {
        this.success.set(`Account status for ${u.name} set to ${nextStatus}`);
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => this.error.set(err.error?.message ?? 'Status update failed'),
    });
  }

  remove(u: AdminUser) {
    if (!confirm(`Delete ${u.name}? Their jobs and proposals will be permanently removed.`)) return;
    this.error.set('');
    this.service.deleteUser(u.id).subscribe({
      next: () => {
        this.success.set(`User ${u.name} removed successfully`);
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => this.error.set(err.error?.message ?? 'Delete failed'),
    });
  }
}
