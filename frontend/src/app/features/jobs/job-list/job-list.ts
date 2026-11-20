import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JobService } from '../job.service';
import { Job } from '../job.model';
import { CurrentUser } from '../../../core/current-user';

@Component({
  selector: 'app-job-list',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="list-head">
      <div>
        <h2>{{ currentUser.isClient ? '💼 My Posted Jobs' : '💼 Available Student Jobs' }}</h2>
        <p class="head-sub">
          {{ currentUser.isClient
              ? 'Manage your posted gigs, review candidate pitches, and track project status.'
              : 'Browse active student tasks, send competitive pitches, and earn money.' }}
        </p>
      </div>
      @if (currentUser.isClient) {
        <a class="btn-create" routerLink="/jobs/new">+ Post a Job</a>
      }
    </div>

    @if (error()) {
      <div class="alert-error">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="loading-state">
        <div class="spinner"></div>
        <p>Loading jobs...</p>
      </div>
    }

    @if (jobs().length === 0 && !loading()) {
      <div class="empty-state">
        <span class="empty-icon">📂</span>
        <h3>{{ currentUser.isClient ? "You haven't posted any jobs yet" : "No jobs posted yet" }}</h3>
        <p>{{ currentUser.isClient ? 'Post a micro-job to receive pitches from talented student peers.' : 'Check back soon or browse the search engine.' }}</p>
        @if (currentUser.isClient) {
          <a class="btn-create" routerLink="/jobs/new">+ Post Your First Job</a>
        }
      </div>
    }

    <div class="jobs-grid">
      @for (j of jobs(); track j.id) {
        <article class="job-card">
          <header class="card-header">
            <h3 class="job-title">{{ j.title }}</h3>
            <span class="budget-badge">{{ j.budget }} <small>TND</small></span>
          </header>

          <p class="job-desc">{{ j.description }}</p>

          <div class="tags-row">
            @for (s of j.skills; track s) {
              <span class="chip-skill">{{ s }}</span>
            }
            @if (j.deadline) {
              <span class="chip-deadline">📅 Due {{ j.deadline | date: 'mediumDate' }}</span>
            } @else {
              <span class="chip-nodeadline">No deadline</span>
            }
          </div>

          <footer class="card-footer">
            <span class="posted-date">Posted {{ j.createdAt | date: 'mediumDate' }}</span>

            <div class="action-buttons">
              @if (canPitch(j)) {
                <a class="btn-pitch" [routerLink]="['/proposals/new', j.id]">⚡ Send Proposal</a>
              }
              @if (canManage(j)) {
                <a class="btn-manage" [routerLink]="['/proposals/job', j.id]">View Bids</a>
                <button class="btn-delete" (click)="remove(j)">Delete</button>
              }
            </div>
          </footer>
        </article>
      }
    </div>
  `,
  styles: `
    .list-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .list-head h2 {
      margin: 0 0 4px;
      font-size: 28px;
    }

    .head-sub {
      margin: 0;
      color: #94a3b8;
      font-size: 14px;
    }

    .btn-create {
      background: #007BFF;
      color: #ffffff;
      padding: 10px 20px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 14px;
      text-decoration: none;
      box-shadow: 0 4px 15px rgba(0, 123, 255, 0.35);
      transition: all 0.2s ease;
    }

    .btn-create:hover {
      background: #0062cc;
      box-shadow: 0 6px 25px rgba(0, 123, 255, 0.6);
      transform: translateY(-1px);
      color: #ffffff;
    }

    .alert-error {
      padding: 14px 18px;
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      border-radius: 12px;
      color: #ff3b60;
      margin-bottom: 24px;
    }

    .loading-state, .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
      margin: 20px 0;
    }

    .empty-icon {
      font-size: 40px;
      display: block;
      margin-bottom: 12px;
    }

    .empty-state h3 {
      margin: 0 0 8px;
    }

    .empty-state p {
      margin: 0 0 20px;
      color: #94a3b8;
    }

    .jobs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 20px;
    }

    .job-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      transition: all 0.2s ease;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    }

    .job-card:hover {
      border-color: #2b354d;
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 123, 255, 0.12);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 12px;
    }

    .job-title {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.3;
    }

    .budget-badge {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 800;
      white-space: nowrap;
      text-shadow: 0 0 8px rgba(0, 123, 255, 0.3);
    }

    .budget-badge small {
      font-size: 11px;
      font-weight: 600;
    }

    .job-desc {
      color: #94a3b8;
      font-size: 14px;
      line-height: 1.6;
      margin: 0 0 16px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }

    .tags-row {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 20px;
    }

    .chip-skill {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid #1e2433;
      color: #cbd5e1;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
    }

    .chip-deadline {
      background: rgba(234, 179, 8, 0.12);
      border: 1px solid rgba(234, 179, 8, 0.3);
      color: #facc15;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
    }

    .chip-nodeadline {
      background: transparent;
      border: 1px dashed #262c3d;
      color: #64748b;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid #161b26;
      flex-wrap: wrap;
      gap: 12px;
    }

    .posted-date {
      color: #64748b;
      font-size: 12px;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .btn-pitch {
      background: #007BFF;
      color: #ffffff;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.3);
      transition: all 0.15s ease;
    }

    .btn-pitch:hover {
      background: #0062cc;
      box-shadow: 0 4px 15px rgba(0, 123, 255, 0.5);
      color: #ffffff;
    }

    .btn-manage {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid #283042;
      color: #cbd5e1;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .btn-manage:hover {
      background: rgba(0, 123, 255, 0.1);
      border-color: #007BFF;
      color: #389bff;
    }

    .btn-delete {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #FF073A;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: none;
      transition: all 0.15s ease;
    }

    .btn-delete:hover {
      background: #FF073A;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(255, 7, 58, 0.5);
    }
  `,
})
export class JobList implements OnInit {
  private service = inject(JobService);
  currentUser = inject(CurrentUser);

  rawJobs = signal<Job[]>([]);
  loading = signal(false);
  error = signal('');

  // The client should only be able to see their own jobs and should not see jobs posted by other clients
  jobs = computed(() => {
    const list = this.rawJobs();
    if (this.currentUser.isClient) {
      return list.filter((j) => this.currentUser.isOwner(j.postedBy));
    }
    return list;
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    // If client, fetch only own jobs
    const filterId = this.currentUser.isClient ? this.currentUser.id : null;
    this.service.list(filterId).subscribe({
      next: (data) => {
        this.rawJobs.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Failed to load jobs');
        this.loading.set(false);
      },
    });
  }

  canPitch(j: Job): boolean {
    // Clients cannot submit proposals. Freelancers (and non-clients) can send proposals for any job they didn't post.
    if (this.currentUser.isClient) return false;
    return !this.currentUser.isOwner(j.postedBy);
  }

  canManage(j: Job): boolean {
    return this.currentUser.isOwner(j.postedBy);
  }

  remove(j: Job) {
    if (!confirm(`Delete "${j.title}"? All its proposals will be deleted too.`)) return;
    this.service.remove(j.id).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(err.error?.message ?? 'Delete failed'),
    });
  }
}
