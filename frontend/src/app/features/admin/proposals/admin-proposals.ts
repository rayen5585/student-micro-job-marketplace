import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../admin.service';
import { Proposal } from '../../proposals/proposal.model';

@Component({
  selector: 'app-admin-proposals',
  imports: [DatePipe, FormsModule],
  template: `
    <div class="proposals-page">
      <div class="head">
        <div>
          <h2>📬 Proposals & Bids ({{ filteredProposals().length }})</h2>
          <p class="sub">Track student pitches, verify agreed price, and moderate submissions.</p>
        </div>
        <div class="filters">
          <select [(ngModel)]="status" class="select-box">
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
            <option value="Completed">Completed</option>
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
              <th>Target Job</th>
              <th>Freelancer</th>
              <th>Bid Price</th>
              <th>Turnaround</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of filteredProposals(); track p.id) {
              <tr>
                <td>#{{ p.id }}</td>
                <td><strong>{{ p.job?.title ?? ('Job #' + p.jobId) }}</strong></td>
                <td>{{ p.freelancer?.name ?? ('Student #' + p.freelancerId) }}</td>
                <td><span class="price-text">{{ p.price }} TND</span></td>
                <td>{{ p.deliveryDays }} day(s)</td>
                <td>
                  <span class="badge" [class]="p.status.toLowerCase()">{{ p.status }}</span>
                </td>
                <td>{{ p.createdAt | date: 'mediumDate' }}</td>
                <td>
                  <button class="danger" (click)="remove(p)">Delete</button>
                </td>
              </tr>
            }
            @if (filteredProposals().length === 0) {
              <tr>
                <td colspan="8" class="empty">No proposals match the selected status filter.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .proposals-page { display: flex; flex-direction: column; gap: 20px; }
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
    .head h2 { margin: 0 0 4px; font-size: 22px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 13px; }
    .select-box { background: #080a0f; border: 1px solid #1e2433; color: #ffffff; padding: 8px 14px; border-radius: 10px; font-size: 13px; outline: none; }
    .select-box:focus { border-color: #007BFF; }
    .alert { padding: 12px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; }
    .alert.error { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.4); color: #ff3b60; }
    .alert.success { background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; }
    .table-card { background: #080b12 !important; border: 1px solid #1a2233 !important; border-radius: 16px; padding: 0; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6); }
    .custom-admin-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; background: #080b12 !important; color: #cbd5e1 !important; margin: 0; }
    .custom-admin-table th { padding: 14px 16px; background: #0e1420 !important; color: #94a3b8 !important; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #1e2433 !important; }
    .custom-admin-table td { padding: 14px 16px; background: #080b12 !important; border-bottom: 1px solid #141c2a !important; color: #cbd5e1 !important; }
    .custom-admin-table tr:hover td { background: rgba(0, 123, 255, 0.06) !important; color: #ffffff !important; }
    .price-text { font-weight: 800; color: #007BFF; }
    .badge { font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px; text-transform: uppercase; }
    .badge.pending { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .badge.accepted { background: rgba(0, 123, 255, 0.15); color: #389bff; }
    .badge.completed { background: rgba(16, 185, 129, 0.15); color: #10b981; }
    .badge.rejected { background: rgba(255, 7, 58, 0.15); color: #ff3b60; }
    .danger { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.35); color: #ff3b60; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; }
    .danger:hover { background: #FF073A; color: #ffffff; }
    .empty { text-align: center; padding: 28px; color: #64748b; }
  `,
})
export class AdminProposals implements OnInit {
  private service = inject(AdminService);
  proposals = signal<Proposal[]>([]);
  error = signal('');
  success = signal('');
  status = '';

  filteredProposals = computed(() => {
    if (!this.status) return this.proposals();
    return this.proposals().filter((p) => p.status === this.status);
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.proposals().subscribe({
      next: (d) => this.proposals.set(d),
      error: (err) => this.error.set(err.error?.message ?? 'Failed to load proposals'),
    });
  }

  remove(p: Proposal) {
    if (!confirm(`Delete proposal #${p.id}?`)) return;
    this.error.set('');
    this.service.deleteProposal(p.id).subscribe({
      next: () => {
        this.success.set(`Proposal #${p.id} removed`);
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => this.error.set(err.error?.message ?? 'Delete failed'),
    });
  }
}
