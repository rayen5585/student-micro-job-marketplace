import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProposalService } from '../proposal.service';
import { Proposal } from '../proposal.model';

@Component({
  selector: 'app-my-proposals',
  imports: [RouterLink],
  template: `
    <div class="proposals-header">
      <div>
        <h2>📬 My Submitted Proposals</h2>
        <p class="header-desc">Track status updates, bids accepted, and completed deliverables.</p>
      </div>
      <a class="btn-browse" routerLink="/search">🔍 Find More Gigs</a>
    </div>

    @if (proposals().length === 0) {
      <div class="empty-state">
        <span class="empty-icon">📝</span>
        <h3>No proposals submitted yet</h3>
        <p>Explore campus jobs and pitch your skills to clients!</p>
        <a class="btn-browse" routerLink="/search">Browse Active Jobs</a>
      </div>
    }

    <div class="proposals-list">
      @for (p of proposals(); track p.id) {
        <article class="proposal-card">
          <div class="card-main">
            <div class="card-title-row">
              <h3>{{ p.job?.title ?? 'Job #' + p.jobId }}</h3>
              <span class="status-badge" [class]="p.status.toLowerCase()">
                {{ p.status }}
              </span>
            </div>

            <p class="cover-letter">{{ p.coverLetter }}</p>

            <div class="meta-row">
              <span class="price-tag"><b>{{ p.price }}</b> TND</span>
              <span class="dot">•</span>
              <span class="delivery-time">⏱️ {{ p.deliveryDays }} day(s) delivery</span>
              @if (p.status === 'Accepted') {
                <span class="dot">•</span>
                <span class="escrow-pill">🛡️ Escrow Funded</span>
              }
            </div>
          </div>

          <div class="card-actions">
            @if (p.status === 'Accepted' || p.status === 'Completed') {
              <a class="btn-chat" [routerLink]="['/proposals/chat', p.id]">
                💬 Open Chat
              </a>
            }
            @if (p.status === 'Pending') {
              <button class="btn-withdraw" (click)="withdraw(p.id)">
                Withdraw Proposal
              </button>
            }
          </div>
        </article>
      }
    </div>
  `,
  styles: `
    .proposals-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .proposals-header h2 {
      margin: 0 0 4px;
      font-size: 28px;
    }

    .header-desc {
      margin: 0;
      color: #94a3b8;
      font-size: 14px;
    }

    .btn-browse {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      padding: 10px 20px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 4px 16px rgba(0, 123, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.28);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-browse:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      box-shadow: 0 6px 24px rgba(0, 123, 255, 0.6), 0 0 16px rgba(0, 123, 255, 0.35);
      transform: translateY(-2px);
      color: #ffffff;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
      margin-top: 16px;
    }

    .empty-icon {
      font-size: 38px;
      display: block;
      margin-bottom: 12px;
    }

    .proposals-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .proposal-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 16px;
      padding: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
      transition: all 0.2s ease;
    }

    .proposal-card:hover {
      border-color: #2b354d;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.6);
    }

    @media (max-width: 768px) {
      .proposal-card {
        flex-direction: column;
        align-items: stretch;
      }
    }

    .card-main {
      flex: 1;
    }

    .card-title-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }

    .card-title-row h3 {
      margin: 0;
      font-size: 18px;
      color: #ffffff;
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
      box-shadow: 0 0 10px rgba(0, 123, 255, 0.3);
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

    .cover-letter {
      color: #94a3b8;
      font-size: 14px;
      margin: 0 0 12px;
      line-height: 1.5;
    }

    .meta-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #cbd5e1;
    }

    .price-tag b {
      color: #007BFF;
      font-size: 15px;
    }

    .dot {
      color: #64748b;
    }

    .card-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 140px;
    }

    .btn-chat {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      padding: 8px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-align: center;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-chat:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      box-shadow: 0 6px 20px rgba(0, 123, 255, 0.55);
      transform: translateY(-1.5px);
      color: #ffffff;
    }

    .btn-withdraw {
      background: rgba(255, 7, 58, 0.08);
      border: 1px solid rgba(255, 7, 58, 0.28);
      color: #ff4d6d;
      padding: 8px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow: none;
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-withdraw:hover {
      background: linear-gradient(180deg, #ff2654 0%, #FF073A 100%);
      border-color: #ff6b87;
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(255, 7, 58, 0.5);
      transform: translateY(-1.5px);
    }
  `,
})
export class MyProposals implements OnInit {
  private service = inject(ProposalService);
  proposals = signal<Proposal[]>([]);

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.listMine().subscribe((data) => this.proposals.set(data));
  }

  withdraw(id: number) {
    if (!confirm('Are you sure you want to withdraw this proposal?')) return;
    this.service.withdraw(id).subscribe(() => this.load());
  }
}
