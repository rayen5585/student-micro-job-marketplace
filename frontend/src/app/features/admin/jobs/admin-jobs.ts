import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../admin.service';
import { AdminJob } from '../admin.model';

@Component({
  selector: 'app-admin-jobs',
  imports: [DatePipe, FormsModule],
  template: `
    <div class="jobs-page">
      <div class="head">
        <div>
          <h2>💼 Micro-Jobs Directory ({{ filteredJobs().length }})</h2>
          <p class="sub">Review posted student tasks, monitor budgets, and delete fraudulent listings.</p>
        </div>
        <div class="filters">
          <input type="text" [(ngModel)]="search" placeholder="🔍 Search title or skills..." class="search-box" />
        </div>
      </div>

      @if (error()) { <div class="alert error">{{ error() }}</div> }
      @if (success()) { <div class="alert success">{{ success() }}</div> }

      <div class="table-card">
        <table class="custom-admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Job Title</th>
              <th>Client</th>
              <th>Budget</th>
              <th>Skills Required</th>
              <th>Bids</th>
              <th>Deadline</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (j of filteredJobs(); track j.id) {
              <tr>
                <td>#{{ j.id }}</td>
                <td><strong>{{ j.title }}</strong></td>
                <td>{{ j.ownerName ?? ('Client #' + j.postedBy) }}</td>
                <td><span class="budget-badge">{{ j.budget }} TND</span></td>
                <td>
                  <div class="skills-cluster">
                    @for (s of j.skills; track s) {
                      <span class="skill-tag">{{ s }}</span>
                    }
                  </div>
                </td>
                <td><span class="bids-badge">{{ j.bidsCount }} bids</span></td>
                <td>{{ j.deadline ? (j.deadline | date: 'mediumDate') : 'No deadline' }}</td>
                <td>
                  <button class="danger" (click)="remove(j)">Delete</button>
                </td>
              </tr>
            }
            @if (filteredJobs().length === 0) {
              <tr>
                <td colspan="8" class="empty">No jobs match your search filter.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .jobs-page { display: flex; flex-direction: column; gap: 20px; }
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
    .head h2 { margin: 0 0 4px; font-size: 22px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 13px; }
    .search-box { background: #080a0f; border: 1px solid #1e2433; color: #ffffff; padding: 8px 14px; border-radius: 10px; font-size: 13px; outline: none; }
    .search-box:focus { border-color: #007BFF; }
    .alert { padding: 12px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; }
    .alert.error { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.4); color: #ff3b60; }
    .alert.success { background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; }
    .table-card { background: #080b12 !important; border: 1px solid #1a2233 !important; border-radius: 16px; padding: 0; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6); }
    .custom-admin-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; background: #080b12 !important; color: #cbd5e1 !important; margin: 0; }
    .custom-admin-table th { padding: 14px 16px; background: #0e1420 !important; color: #94a3b8 !important; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #1e2433 !important; }
    .custom-admin-table td { padding: 14px 16px; background: #080b12 !important; border-bottom: 1px solid #141c2a !important; color: #cbd5e1 !important; }
    .custom-admin-table tr:hover td { background: rgba(0, 123, 255, 0.06) !important; color: #ffffff !important; }
    .budget-badge { font-weight: 800; color: #007BFF; }
    .skills-cluster { display: flex; gap: 4px; flex-wrap: wrap; }
    .skill-tag { font-size: 11px; background: #141b26; border: 1px solid #1e293b; color: #cbd5e1; padding: 2px 6px; border-radius: 6px; }
    .bids-badge { font-size: 11px; font-weight: 700; background: rgba(0, 123, 255, 0.15); color: #389bff; padding: 3px 8px; border-radius: 6px; }
    .danger { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.35); color: #ff3b60; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; }
    .danger:hover { background: #FF073A; color: #ffffff; }
    .empty { text-align: center; padding: 28px; color: #64748b; }
  `,
})
export class AdminJobs implements OnInit {
  private service = inject(AdminService);
  jobs = signal<AdminJob[]>([]);
  error = signal('');
  success = signal('');
  search = '';

  filteredJobs = computed(() => {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.jobs();
    return this.jobs().filter(
      (j) => j.title.toLowerCase().includes(q) || j.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.jobs().subscribe({
      next: (d) => this.jobs.set(d),
      error: (err) => this.error.set(err.error?.message ?? 'Failed to load jobs'),
    });
  }

  remove(j: AdminJob) {
    if (!confirm(`Delete "${j.title}" and its ${j.bidsCount} bid(s)?`)) return;
    this.error.set('');
    this.service.deleteJob(j.id).subscribe({
      next: () => {
        this.success.set(`Job "${j.title}" deleted`);
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => this.error.set(err.error?.message ?? 'Delete failed'),
    });
  }
}
