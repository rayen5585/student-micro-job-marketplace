import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProposalService } from '../proposal.service';
import { Proposal, ProposalStatus } from '../proposal.model';

@Component({
  selector: 'app-job-proposals',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="bids-header">
      <div>
        <h2>📋 Proposals on Job #{{ jobId }}</h2>
        <p class="bids-sub">Review competing student proposals, choose the best candidate, and manage completion.</p>
      </div>
      <a class="btn-back" routerLink="/jobs">← Back to Jobs</a>
    </div>

    @if (error()) {
      <div class="alert-error">{{ error() }}</div>
    }

    @if (proposals().length === 0 && !error()) {
      <div class="empty-state">
        <span class="empty-icon">⏳</span>
        <h3>No proposals received yet</h3>
        <p>Freelancer proposals will appear here as soon as students apply.</p>
      </div>
    }

    <div class="bids-list">
      @for (p of proposals(); track p.id) {
        <article class="bid-card" [class.accepted-card]="p.status === 'Accepted'">
          <header class="bid-header">
            <div class="freelancer-info">
              <div class="freelancer-avatar">
                {{ p.freelancer?.name?.charAt(0)?.toUpperCase() ?? 'F' }}
              </div>
              <div>
                <strong>{{ p.freelancer?.name ?? 'Freelancer' }}</strong>
                <small class="bid-time">{{ p.createdAt | date: 'mediumDate' }}</small>
              </div>
            </div>

            <div class="header-badges">
              <span class="price-chip">{{ p.price }} TND</span>
              <span class="status-badge" [class]="p.status.toLowerCase()">
                {{ p.status }}
              </span>
            </div>
          </header>

          <p class="bid-pitch">{{ p.coverLetter }}</p>

          <footer class="bid-footer">
            <span class="delivery-badge">⏱️ {{ p.deliveryDays }} day(s) turnaround</span>

            <div class="bid-actions">
              @if (p.status === 'Pending') {
                <button class="btn-accept" (click)="setStatus(p, 'Accepted')">
                  ✓ Accept Pitch
                </button>
                <button class="btn-reject" (click)="setStatus(p, 'Rejected')">
                  ✕ Reject
                </button>
              }

              @if (p.status === 'Accepted') {
                <a class="btn-chat" [routerLink]="['/proposals/chat', p.id]">
                  💬 Chat with Freelancer
                </a>
                <button class="btn-complete" (click)="setStatus(p, 'Completed')">
                  🎉 Mark Completed
                </button>
              }

              @if (p.status === 'Completed') {
                <a class="btn-chat" [routerLink]="['/proposals/chat', p.id]">
                  💬 View History
                </a>
                <span class="completed-label">✓ Completed</span>
              }
            </div>
          </footer>
        </article>
      }
    </div>
  `,
  styles: `
    .bids-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .bids-header h2 {
      margin: 0 0 4px;
      font-size: 28px;
    }

    .bids-sub {
      margin: 0;
      color: #94a3b8;
      font-size: 14px;
    }

    .btn-back {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid #283042;
      color: #cbd5e1;
      padding: 8px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.2s ease;
    }

    .btn-back:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }

    .alert-error {
      padding: 14px 18px;
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      border-radius: 12px;
      color: #ff3b60;
      margin-bottom: 20px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
    }

    .empty-icon {
      font-size: 38px;
      display: block;
      margin-bottom: 12px;
    }

    .bids-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .bid-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 16px;
      padding: 24px;
      transition: all 0.2s ease;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
    }

    .bid-card:hover {
      border-color: #2b354d;
      transform: translateY(-2px);
    }

    .bid-card.accepted-card {
      border-color: #007BFF;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6), 0 0 25px rgba(0, 123, 255, 0.2);
    }

    .bid-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      flex-wrap: wrap;
      gap: 12px;
    }

    .freelancer-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .freelancer-avatar {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 16px;
    }

    .freelancer-info strong {
      display: block;
      color: #ffffff;
      font-size: 16px;
    }

    .bid-time {
      color: #64748b;
      font-size: 12px;
    }

    .header-badges {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .price-chip {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      font-weight: 800;
      padding: 4px 12px;
      border-radius: 8px;
      font-size: 15px;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 3px 10px;
      border-radius: 9999px;
      text-transform: uppercase;
    }

    .status-badge.pending {
      background: rgba(234, 179, 8, 0.15);
      border: 1px solid rgba(234, 179, 8, 0.35);
      color: #facc15;
    }

    .status-badge.accepted {
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
    }

    .status-badge.completed {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #34d399;
    }

    .status-badge.rejected {
      background: rgba(255, 7, 58, 0.15);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60;
    }

    .bid-pitch {
      color: #cbd5e1;
      font-size: 14px;
      line-height: 1.6;
      margin: 0 0 16px;
    }

    .bid-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 14px;
      border-top: 1px solid #161b26;
      flex-wrap: wrap;
      gap: 12px;
    }

    .delivery-badge {
      color: #94a3b8;
      font-size: 13px;
    }

    .bid-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }

    .btn-accept {
      background: #007BFF;
      color: #ffffff;
      padding: 7px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      border: none;
      cursor: pointer;
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.3);
      transition: all 0.15s ease;
    }

    .btn-accept:hover {
      background: #0062cc;
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.55);
    }

    .btn-reject {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #FF073A;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: none;
      transition: all 0.15s ease;
    }

    .btn-reject:hover {
      background: #FF073A;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(255, 7, 58, 0.5);
    }

    .btn-complete {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #34d399;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .btn-complete:hover {
      background: #10b981;
      color: #ffffff;
      box-shadow: 0 0 15px rgba(16, 185, 129, 0.5);
    }

    .btn-chat {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .btn-chat:hover {
      background: #007BFF;
      color: #ffffff;
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.4);
    }

    .completed-label {
      color: #34d399;
      font-size: 13px;
      font-weight: 700;
    }
  `,
})
export class JobProposals implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(ProposalService);

  jobId = Number(this.route.snapshot.paramMap.get('jobId'));
  proposals = signal<Proposal[]>([]);
  error = signal('');

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.listForJob(this.jobId).subscribe({
      next: (data) => {
        this.error.set('');
        this.proposals.set(data);
      },
      error: (err) => this.error.set(err.error?.message ?? 'Failed to load bids'),
    });
  }

  setStatus(p: Proposal, status: ProposalStatus) {
    this.service.changeStatus(p.id, status).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(err.error?.message ?? 'Action failed'),
    });
  }
}
