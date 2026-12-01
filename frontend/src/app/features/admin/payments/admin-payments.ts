import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, UpperCasePipe } from '@angular/common';
import { PaymentService, PaymentRecord, PaymentStats } from '../../../core/services/payment.service';

@Component({
  selector: 'app-admin-payments',
  imports: [DatePipe, UpperCasePipe],
  template: `
    <div class="payments-page">
      <div class="head">
        <div>
          <h2>💳 Escrow & Payments Ledger</h2>
          <p class="sub">Real-time escrow audits, transaction status, and direct mediator release or refund controls.</p>
        </div>
        <button type="button" class="btn-refresh" (click)="load()">↻ Refresh Ledger</button>
      </div>

      @if (alert()) {
        <div class="alert" [class.error]="alertType() === 'error'" [class.success]="alertType() === 'success'">
          {{ alert() }}
        </div>
      }

      <!-- Escrow Totals Row -->
      <div class="escrow-totals-grid">
        <div class="escrow-stat-card">
          <small>Total Platform Volume</small>
          <strong class="text-blue">{{ stats()?.totalVolume || '0.00' }} <span class="curr">TND</span></strong>
          <span>All client checkouts</span>
        </div>
        <div class="escrow-stat-card">
          <small>Currently in Escrow</small>
          <strong class="text-amber">{{ stats()?.inEscrow || '0.00' }} <span class="curr">TND</span></strong>
          <span>Protected active gigs</span>
        </div>
        <div class="escrow-stat-card">
          <small>Released to Students</small>
          <strong class="text-green">{{ stats()?.released || '0.00' }} <span class="curr">TND</span></strong>
          <span>100% completed tasks</span>
        </div>
        <div class="escrow-stat-card">
          <small>Dispute Refunds</small>
          <strong class="text-neon">{{ stats()?.refunded || '0.00' }} <span class="curr">TND</span></strong>
          <span>Cancelled transactions</span>
        </div>
      </div>

      <div class="table-card">
        <table class="custom-admin-table">
          <thead>
            <tr>
              <th>Ref #</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Task #</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (pay of payments(); track pay.id) {
              <tr>
                <td><code>{{ pay.transactionRef }}</code></td>
                <td><strong class="price-text">{{ pay.amount }} TND</strong></td>
                <td>
                  <span class="badge-blue">{{ pay.method | uppercase }}</span>
                </td>
                <td>Task #{{ pay.jobId || 'N/A' }}</td>
                <td>
                  <span class="status-badge" [class]="pay.status">{{ pay.status }}</span>
                </td>
                <td>{{ pay.createdAt | date: 'mediumDate' }}</td>
                <td>
                  <div class="actions">
                    @if (pay.status === 'escrowed') {
                      <button type="button" class="btn-release" (click)="release(pay.id)">Release to Freelancer</button>
                      <button type="button" class="btn-refund" (click)="refund(pay.id)">Refund Client</button>
                    } @else {
                      <span class="badge-settled">✓ Settled</span>
                    }
                  </div>
                </td>
              </tr>
            }
            @if (payments().length === 0) {
              <tr>
                <td colspan="7" class="empty">No payment transactions recorded yet.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .payments-page { display: flex; flex-direction: column; gap: 20px; }
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
    .head h2 { margin: 0 0 4px; font-size: 22px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 13px; }

    .btn-refresh {
      background: rgba(0, 123, 255, 0.15); border: 1px solid rgba(0, 123, 255, 0.4);
      color: #389bff; padding: 8px 16px; border-radius: 10px; font-size: 13px;
      font-weight: 700; cursor: pointer; transition: all 0.2s ease;
    }
    .btn-refresh:hover { background: #007BFF; color: #ffffff; }

    .alert { padding: 12px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; }
    .alert.error { background: rgba(255, 7, 58, 0.15); border: 1px solid rgba(255, 7, 58, 0.4); color: #ff3b60; }
    .alert.success { background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; }

    .escrow-totals-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
    }

    .escrow-stat-card {
      background: #080a10;
      border: 1px solid #1a2233;
      border-radius: 14px;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .escrow-stat-card small {
      color: #94a3b8;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .escrow-stat-card strong {
      font-size: 22px;
      font-weight: 800;
    }

    .escrow-stat-card span {
      color: #64748b;
      font-size: 11px;
    }

    .text-blue { color: #007BFF; }
    .text-amber { color: #f59e0b; }
    .text-green { color: #10b981; }
    .text-neon { color: #FF073A; }
    .curr { font-size: 14px; color: #cbd5e1; }

    .table-card {
      background: #080b12 !important;
      border: 1px solid #1a2233 !important;
      border-radius: 16px;
      padding: 0;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
    }

    .custom-admin-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
      background: #080b12 !important;
      color: #cbd5e1 !important;
      margin: 0;
    }

    .custom-admin-table th {
      padding: 14px 16px;
      background: #0e1420 !important;
      color: #94a3b8 !important;
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #1e2433 !important;
    }

    .custom-admin-table td {
      padding: 14px 16px;
      background: #080b12 !important;
      border-bottom: 1px solid #141c2a !important;
      color: #cbd5e1 !important;
    }

    .custom-admin-table tr:hover td {
      background: rgba(0, 123, 255, 0.06) !important;
      color: #ffffff !important;
    }

    code {
      background: #141b27;
      border: 1px solid #1e2638;
      padding: 2px 6px;
      border-radius: 4px;
      color: #cbd5e1;
      font-size: 11px;
    }

    .price-text {
      font-weight: 800;
      color: #007BFF;
    }

    .badge-blue {
      background: rgba(0, 123, 255, 0.15);
      color: #389bff;
      padding: 3px 8px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 11px;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      text-transform: uppercase;
    }

    .status-badge.escrowed { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .status-badge.released { background: rgba(16, 185, 129, 0.15); color: #10b981; }
    .status-badge.refunded { background: rgba(255, 7, 58, 0.15); color: #ff3b60; }

    .actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .btn-release {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #10b981;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-release:hover { background: #10b981; color: #ffffff; }

    .btn-refund {
      background: rgba(255, 7, 58, 0.15);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-refund:hover { background: #FF073A; color: #ffffff; }

    .badge-settled {
      font-size: 11px;
      color: #64748b;
      font-weight: 700;
    }

    .empty {
      text-align: center;
      padding: 28px;
      color: #64748b;
    }
  `,
})
export class AdminPayments implements OnInit {
  private paymentService = inject(PaymentService);

  stats = signal<PaymentStats | null>(null);
  payments = signal<PaymentRecord[]>([]);
  alert = signal('');
  alertType = signal<'success' | 'error'>('success');

  ngOnInit() {
    this.load();
  }

  load() {
    this.paymentService.getAdminAll().subscribe({
      next: (res) => {
        this.stats.set(res.stats);
        this.payments.set(res.payments);
      },
      error: () => {},
    });
  }

  release(id: number) {
    if (!confirm('Release this payment from Escrow to the student freelancer?')) return;
    this.paymentService.releaseEscrow(id).subscribe({
      next: (res) => {
        this.showAlert(res.message || 'Payment released to freelancer', 'success');
        this.load();
      },
      error: (err) => this.showAlert(err.error?.error || 'Release failed', 'error')
    });
  }

  refund(id: number) {
    if (!confirm('Refund this payment back to the client?')) return;
    this.paymentService.refundPayment(id).subscribe({
      next: (res) => {
        this.showAlert(res.message || 'Payment refunded to client', 'success');
        this.load();
      },
      error: (err) => this.showAlert(err.error?.error || 'Refund failed', 'error')
    });
  }

  private showAlert(msg: string, type: 'success' | 'error') {
    this.alert.set(msg);
    this.alertType.set(type);
    setTimeout(() => this.alert.set(''), 4000);
  }
}
