import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProposalService } from '../proposal.service';
import { Proposal, ProposalStatus } from '../proposal.model';
import { PaymentService } from '../../../core/services/payment.service';

@Component({
  selector: 'app-job-proposals',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <div class="bids-header">
      <div>
        <h2>📋 Proposals on Job #{{ jobId }}</h2>
        <p class="bids-sub">Review competing student proposals, choose the best candidate, and manage completion with Escrow protection.</p>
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
            <div class="footer-meta">
              <span class="delivery-badge">⏱️ {{ p.deliveryDays }} day(s) turnaround</span>
              @if (p.status === 'Accepted') {
                <span class="escrow-badge">🛡️ Escrow Secured</span>
              }
            </div>

            <div class="bid-actions">
              @if (p.status === 'Pending') {
                <button class="btn-accept" (click)="openPaymentModal(p)">
                  💳 Accept & Fund Escrow
                </button>
                <button class="btn-reject" (click)="setStatus(p, 'Rejected')">
                  ✕ Reject
                </button>
              }

              @if (p.status === 'Accepted') {
                <a class="btn-chat" [routerLink]="['/proposals/chat', p.id]">
                  💬 Chat with Freelancer
                </a>
                <button class="btn-complete" (click)="completeAndRelease(p)">
                  🎉 Release Payment & Complete
                </button>
              }

              @if (p.status === 'Completed') {
                <a class="btn-chat" [routerLink]="['/proposals/chat', p.id]">
                  💬 View History
                </a>
                <span class="completed-label">✓ Funds Released & Completed</span>
              }
            </div>
          </footer>
        </article>
      }
    </div>

    <!-- Escrow Payment Modal -->
    @if (selectedProposal()) {
      <div class="payment-modal-overlay" (click)="closePaymentModal()">
        <div class="payment-modal-card" (click)="$event.stopPropagation()">
          <div class="payment-modal-head">
            <div class="head-title">
              <span class="escrow-icon">🛡️</span>
              <div>
                <h3>Deposit Funds into Escrow</h3>
                <small>Funds are held safely until you approve the student's final delivery</small>
              </div>
            </div>
            <button class="btn-close" (click)="closePaymentModal()">✕</button>
          </div>

          <!-- Order Summary -->
          <div class="order-summary">
            <div class="summary-line">
              <span>Agreed Proposal Price</span>
              <strong>{{ selectedProposal()?.price }} TND</strong>
            </div>
            <div class="summary-line">
              <span>Platform Protection Fee</span>
              <span class="green-text">0.00 TND (Student 0% Fee)</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-total">
              <span>Total to Deposit</span>
              <strong class="blue-text">{{ selectedProposal()?.price }} TND</strong>
            </div>
          </div>

          <!-- Payment Methods Tabs -->
          <label class="section-label">Select Payment Method</label>
          <div class="methods-grid">
            <div class="method-card" [class.active]="selectedMethod === 'card'" (click)="selectedMethod = 'card'">
              <span class="method-icon">💳</span>
              <strong>Credit / CIB</strong>
              <small>Visa, Mastercard</small>
            </div>
            <div class="method-card" [class.active]="selectedMethod === 'd17'" (click)="selectedMethod = 'd17'">
              <span class="method-icon">📲</span>
              <strong>D17 Mobile</strong>
              <small>Poste Tunisienne</small>
            </div>
            <div class="method-card" [class.active]="selectedMethod === 'flouci'" (click)="selectedMethod = 'flouci'">
              <span class="method-icon">⚡</span>
              <strong>Flouci / Sobflous</strong>
              <small>Digital Wallet</small>
            </div>
            <div class="method-card" [class.active]="selectedMethod === 'paypal'" (click)="selectedMethod = 'paypal'">
              <span class="method-icon">🌐</span>
              <strong>PayPal</strong>
              <small>International</small>
            </div>
          </div>

          <!-- Form depending on method -->
          @if (selectedMethod === 'card') {
            <div class="form-body">
              <label>Cardholder Full Name</label>
              <input type="text" [(ngModel)]="cardHolder" placeholder="e.g. Rayen Khammessi" />

              <label>Card Number</label>
              <input type="text" [(ngModel)]="cardNumber" placeholder="0000 0000 0000 0000" maxlength="19" />

              <div class="form-row-2">
                <div>
                  <label>Expiry (MM/YY)</label>
                  <input type="text" [(ngModel)]="cardExpiry" placeholder="12/28" maxlength="5" />
                </div>
                <div>
                  <label>CVC / CVV</label>
                  <input type="password" [(ngModel)]="cardCvv" placeholder="•••" maxlength="4" />
                </div>
              </div>
            </div>
          }

          @if (selectedMethod === 'd17') {
            <div class="form-body">
              <label>D17 Registered Phone Number</label>
              <input type="text" [(ngModel)]="d17Phone" placeholder="+216 98 000 000" />
              <small class="hint-text">A confirmation SMS push notification will be sent to your phone.</small>
            </div>
          }

          @if (selectedMethod === 'flouci') {
            <div class="form-body">
              <label>Flouci Wallet ID / Phone</label>
              <input type="text" [(ngModel)]="d17Phone" placeholder="Enter Flouci identifier..." />
              <small class="hint-text">Instant OTP transfer with zero platform surcharge.</small>
            </div>
          }

          @if (selectedMethod === 'paypal') {
            <div class="form-body">
              <label>PayPal Email</label>
              <input type="email" placeholder="student@paypal.com" />
              <small class="hint-text">Redirects to PayPal sandbox / express checkout.</small>
            </div>
          }

          @if (paymentError()) {
            <div class="alert-error">{{ paymentError() }}</div>
          }

          <!-- Submit Button -->
          <div class="modal-footer">
            <button class="btn-cancel" (click)="closePaymentModal()">Cancel</button>
            <button class="btn-pay" [disabled]="isPaying()" (click)="processEscrowPayment()">
              {{ isPaying() ? 'Securing Funds...' : ('🔒 Pay ' + selectedProposal()?.price + ' TND to Escrow') }}
            </button>
          </div>
        </div>
      </div>
    }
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
      color: #ffffff;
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
      font-size: 15px;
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
      font-size: 16px;
      font-weight: 800;
      color: #007BFF;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .status-badge.pending {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }

    .status-badge.accepted {
      background: rgba(0, 123, 255, 0.15);
      color: #389bff;
      border: 1px solid rgba(0, 123, 255, 0.3);
    }

    .status-badge.completed {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .status-badge.rejected {
      background: rgba(255, 7, 58, 0.15);
      color: #ff3b60;
      border: 1px solid rgba(255, 7, 58, 0.3);
    }

    .bid-pitch {
      color: #cbd5e1;
      font-size: 14px;
      line-height: 1.6;
      margin: 0 0 16px;
      white-space: pre-wrap;
    }

    .bid-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 14px;
      border-top: 1px solid #1a2233;
      flex-wrap: wrap;
      gap: 12px;
    }

    .footer-meta {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .delivery-badge {
      color: #94a3b8;
      font-size: 13px;
    }

    .escrow-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(0, 123, 255, 0.15);
      color: #389bff;
      border: 1px solid rgba(0, 123, 255, 0.3);
    }

    .bid-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .btn-accept {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 8px 18px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0, 123, 255, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.28);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-accept:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      box-shadow: 0 6px 20px rgba(0, 123, 255, 0.55);
      transform: translateY(-1.5px);
    }

    .btn-reject {
      background: rgba(255, 7, 58, 0.08);
      border: 1px solid rgba(255, 7, 58, 0.28);
      color: #ff4d6d;
      padding: 8px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-reject:hover {
      background: linear-gradient(180deg, #ff2654 0%, #FF073A 100%);
      border-color: #ff6b87;
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(255, 7, 58, 0.5);
      transform: translateY(-1.5px);
    }

    .btn-complete {
      background: linear-gradient(180deg, #1cd396 0%, #10b981 60%, #059669 100%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #ffffff;
      padding: 8px 18px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.28);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-complete:hover {
      background: linear-gradient(180deg, #34d399 0%, #0ea371 60%, #047857 100%);
      box-shadow: 0 6px 20px rgba(16, 185, 129, 0.55);
      transform: translateY(-1.5px);
    }

    .btn-chat {
      background: #0b0f18;
      border: 1px solid #1e283d;
      color: #cbd5e1;
      padding: 8px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-chat:hover {
      background: #121927;
      border-color: rgba(0, 123, 255, 0.5);
      color: #389bff;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5), 0 0 14px rgba(0, 123, 255, 0.25);
      transform: translateY(-1.5px);
    }

    .completed-label {
      color: #34d399;
      font-size: 13px;
      font-weight: 700;
    }

    /* ── Escrow Modal ────────────────────────────────────────────────────────── */
    .payment-modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .payment-modal-card {
      width: 100%;
      max-width: 520px;
      background: #0d111a;
      border: 1px solid #1e2638;
      border-radius: 20px;
      padding: 28px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 123, 255, 0.2);
      color: #ffffff;
      max-height: 90vh;
      overflow-y: auto;
    }

    .payment-modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }

    .head-title {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .escrow-icon {
      font-size: 28px;
    }

    .head-title h3 {
      margin: 0;
      font-size: 18px;
      color: #ffffff;
    }

    .head-title small {
      color: #94a3b8;
      font-size: 12px;
    }

    .btn-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 18px;
      cursor: pointer;
    }

    .order-summary {
      background: #080a10;
      border: 1px solid #1a2233;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
    }

    .summary-line {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: #94a3b8;
      margin-bottom: 6px;
    }

    .green-text {
      color: #10b981;
      font-weight: 600;
    }

    .summary-divider {
      border-top: 1px solid #1a2233;
      margin: 10px 0;
    }

    .summary-total {
      display: flex;
      justify-content: space-between;
      font-size: 15px;
      color: #ffffff;
    }

    .blue-text {
      color: #007BFF;
      font-size: 18px;
    }

    .section-label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
      margin-bottom: 10px;
      display: block;
    }

    .methods-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 20px;
    }

    .method-card {
      background: #080a10;
      border: 1px solid #1a2233;
      border-radius: 12px;
      padding: 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition: all 0.15s ease;
    }

    .method-card:hover {
      border-color: #2b354d;
      background: #111726;
    }

    .method-card.active {
      border-color: #007BFF;
      background: rgba(0, 123, 255, 0.12);
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.2);
    }

    .method-icon {
      font-size: 20px;
      margin-bottom: 4px;
    }

    .method-card strong {
      font-size: 13px;
      color: #ffffff;
    }

    .method-card small {
      font-size: 11px;
      color: #94a3b8;
    }

    .form-body {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 20px;
    }

    .form-body label {
      font-size: 12px;
      color: #94a3b8;
      margin-bottom: -4px;
    }

    .form-body input {
      background: #080a10;
      border: 1px solid #1a2233;
      border-radius: 10px;
      padding: 10px 14px;
      color: #ffffff;
      font-size: 13px;
      outline: none;
    }

    .form-body input:focus {
      border-color: #007BFF;
    }

    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .hint-text {
      font-size: 11px;
      color: #64748b;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 14px;
      border-top: 1px solid #1a2233;
    }

    .btn-cancel {
      background: transparent;
      border: 1px solid #1e2638;
      color: #94a3b8;
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-cancel:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #ffffff;
    }

    .btn-pay {
      background: #007BFF;
      border: none;
      color: #ffffff;
      padding: 10px 22px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 123, 255, 0.4);
    }

    .btn-pay:hover:not(:disabled) {
      background: #0062cc;
    }

    .btn-pay:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class JobProposals implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(ProposalService);
  private paymentService = inject(PaymentService);

  jobId = Number(this.route.snapshot.paramMap.get('jobId'));
  proposals = signal<Proposal[]>([]);
  error = signal('');
  paymentError = signal('');
  isPaying = signal(false);

  // Escrow Payment state
  selectedProposal = signal<Proposal | null>(null);
  selectedMethod: 'card' | 'd17' | 'flouci' | 'paypal' = 'card';
  cardHolder = '';
  cardNumber = '';
  cardExpiry = '';
  cardCvv = '';
  d17Phone = '';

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

  openPaymentModal(p: Proposal) {
    this.selectedProposal.set(p);
    this.paymentError.set('');
    this.cardHolder = 'Rayen Client';
    this.cardNumber = '4242 •••• •••• 4242';
    this.cardExpiry = '08/28';
    this.cardCvv = '888';
    this.d17Phone = '+216 98 123 456';
  }

  closePaymentModal() {
    this.selectedProposal.set(null);
    this.paymentError.set('');
  }

  processEscrowPayment() {
    const p = this.selectedProposal();
    if (!p) return;

    this.isPaying.set(true);
    this.paymentError.set('');

    this.paymentService.processPayment({
      jobId: this.jobId,
      proposalId: p.id,
      amount: Number(p.price),
      method: this.selectedMethod,
      recipientId: p.freelancerId,
      payerCardLast4: this.selectedMethod === 'card' ? '4242' : undefined,
      payerPhone: this.selectedMethod === 'd17' || this.selectedMethod === 'flouci' ? this.d17Phone : undefined,
      notes: `Escrow payment for Task #${this.jobId} awarded to Freelancer #${p.freelancerId}`
    }).subscribe({
      next: () => {
        this.isPaying.set(false);
        this.closePaymentModal();
        this.load();
      },
      error: (err) => {
        this.isPaying.set(false);
        this.paymentError.set(err.error?.error || 'Payment failed. Please verify credentials.');
      }
    });
  }

  completeAndRelease(p: Proposal) {
    if (!confirm(`Confirm completion and release ${p.price} TND from Escrow to the student freelancer?`)) return;
    this.setStatus(p, 'Completed');
  }

  setStatus(p: Proposal, status: ProposalStatus) {
    this.service.changeStatus(p.id, status).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(err.error?.message ?? 'Action failed'),
    });
  }
}
