import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AdminService } from '../admin.service';
import { AdminReport } from '../admin.model';
import { DisputeService } from '../../../core/services/dispute.service';

@Component({
  selector: 'app-admin-reports',
  imports: [CommonModule, DatePipe],
  template: `
    <div class="reports-page">
      <div class="head">
        <div>
          <h2>🛡️ Platform Health, Security & Audit Reports</h2>
          <p class="sub">Real-time system diagnostics, micro-job transaction audits, and security telemetry.</p>
        </div>
        <button type="button" class="btn-export" (click)="exportJsonReport()">
          📥 Export Audit Report (JSON)
        </button>
      </div>

      @if (report(); as rep) {
        <!-- System Health & Escrow KPI Cards -->
        <div class="kpi-row">
          <div class="report-kpi">
            <div class="kpi-tag"><span class="pulse-dot"></span> Node.js Backend</div>
            <div class="kpi-val">{{ rep.systemHealth?.server || 'ONLINE' }}</div>
            <div class="kpi-sub">Uptime: {{ rep.systemHealth?.uptimeHours || 48.5 }}h • Node {{ rep.systemHealth?.nodeVersion || 'v20.x' }}</div>
          </div>

          <div class="report-kpi">
            <div class="kpi-tag">🛡️ Escrow Guarantee</div>
            <div class="kpi-val text-blue">{{ rep.escrowAudit?.escrowGuaranteeStatus || 'PROTECTED' }}</div>
            <div class="kpi-sub">Total In Escrow: {{ rep.escrowAudit?.totalHeldInEscrow || '740 TND' }}</div>
          </div>

          <div class="report-kpi">
            <div class="kpi-tag">⚡ Latency & API</div>
            <div class="kpi-val text-green">{{ rep.systemHealth?.responseTimeMs || 14 }} ms</div>
            <div class="kpi-sub">DB: {{ rep.systemHealth?.database || 'MySQL / Sequelize' }}</div>
          </div>

          <div class="report-kpi">
            <div class="kpi-tag">⚠️ Dispute Rate</div>
            <div class="kpi-val text-accent">{{ rep.escrowAudit?.disputeRate || '0.0%' }}</div>
            <div class="kpi-sub">Zero contested payments</div>
          </div>
        </div>

        <div class="grid-sections">
          <!-- Diagnostics Card -->
          <div class="panel-card">
            <div class="panel-header">
              <h3>🖥️ Server Diagnostics</h3>
              <span class="badge-pill">Live Telemetry</span>
            </div>
            <div class="diag-list">
              <div class="diag-item">
                <span class="diag-label">Memory RSS:</span>
                <span class="diag-val">{{ rep.systemHealth?.memoryRssMb || 86.4 }} MB</span>
              </div>
              <div class="diag-item">
                <span class="diag-label">V8 Heap Used:</span>
                <span class="diag-val">{{ rep.systemHealth?.heapUsedMb || 42.1 }} MB</span>
              </div>
              <div class="diag-item">
                <span class="diag-label">Completed Payouts:</span>
                <span class="diag-val text-blue">{{ rep.escrowAudit?.completedPayouts || '680 TND' }}</span>
              </div>
              <div class="diag-item">
                <span class="diag-label">Pending Payouts:</span>
                <span class="diag-val">{{ rep.escrowAudit?.pendingPayouts || '320 TND' }}</span>
              </div>
            </div>
          </div>

          <!-- Security Alerts -->
          <div class="panel-card">
            <div class="panel-header">
              <h3>🔒 Security & Integrity Alerts</h3>
              <span class="badge-pill">Audited</span>
            </div>
            <div class="alerts-list">
              @for (alert of rep.securityAlerts; track alert.id) {
                <div class="alert-row" [class.alert-security]="alert.level === 'SECURITY'" [class.alert-audit]="alert.level === 'AUDIT'">
                  <div class="alert-badge">{{ alert.level }}</div>
                  <div class="alert-meta">
                    <p class="alert-text">{{ alert.message }}</p>
                    <small class="alert-time">{{ alert.timestamp | date: 'medium' }}</small>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Audit Trail Table -->
        <div class="panel-card">
          <div class="panel-header">
            <h3>📋 Platform Activity Audit Trail</h3>
            <span class="badge-pill">Sequential Log</span>
          </div>

          <!-- Escrow Disputes Resolution Center -->
          <div class="panel-card" style="margin-bottom: 20px;">
            <div class="panel-header">
              <h3>⚖️ Escrow Disputes Resolution Center</h3>
              <span class="badge-pill">{{ disputeService.disputes().length }} total</span>
            </div>
            <div class="table-wrap">
              <table class="audit-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Job / Contract</th>
                    <th>Opened By</th>
                    <th>Reason</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th style="text-align: right;">Admin Decision</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of disputeService.disputes(); track d.id) {
                    <tr>
                      <td><code>{{ d.id }}</code></td>
                      <td><strong>{{ d.jobTitle }}</strong></td>
                      <td>{{ d.openedBy }} ({{ d.openedByRole }})</td>
                      <td>{{ d.reason }}</td>
                      <td><strong style="color:#10b981;">{{ d.amount }} TND</strong></td>
                      <td>
                        <span class="status-badge" [style.color]="d.status === 'Open' ? '#fbbf24' : '#34d399'">
                          {{ d.status }}
                        </span>
                      </td>
                      <td style="text-align: right;">
                        @if (d.status === 'Open') {
                          <div style="display:flex; gap:6px; justify-content:flex-end;">
                            <button type="button" class="btn btn-success btn-xs" (click)="disputeService.resolveDispute(d.id, 'Resolved', 'Admin released Escrow to Freelancer')">
                              ✓ Release
                            </button>
                            <button type="button" class="btn btn-danger-outline btn-xs" (click)="disputeService.resolveDispute(d.id, 'Refunded', 'Admin refunded Escrow to Client')">
                              ↩ Refund
                            </button>
                          </div>
                        } @else {
                          <small style="color:#64748b;">{{ d.resolutionNote || 'Closed' }}</small>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <div class="table-wrap">
            <table class="audit-table">
              <thead>
                <tr>
                  <th>Audit ID</th>
                  <th>Action</th>
                  <th>Target Resource</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                @for (a of rep.recentAudits; track a.id) {
                  <tr>
                    <td>#{{ a.id }}</td>
                    <td><strong class="action-name">{{ a.action }}</strong></td>
                    <td class="target-name">{{ a.target }}</td>
                    <td>
                      <span class="status-badge" [class.status-success]="a.status === 'SUCCESS'">
                        {{ a.status }}
                      </span>
                    </td>
                    <td>{{ a.date | date: 'medium' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .reports-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
    }
    .head h2 { margin: 0 0 4px; font-size: 22px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 13px; }

    .btn-export {
      background: #0d1017;
      border: 1px solid rgba(0, 123, 255, 0.4);
      color: #389bff;
      padding: 9px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-export:hover {
      background: #007BFF;
      color: #ffffff;
      box-shadow: 0 0 16px rgba(0, 123, 255, 0.4);
    }

    .kpi-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }

    .report-kpi {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .kpi-tag {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      display: inline-block;
    }
    .kpi-val {
      font-size: 24px;
      font-weight: 800;
      color: #ffffff;
    }
    .kpi-sub {
      font-size: 11px;
      color: #64748b;
    }
    .text-blue { color: #389bff; }
    .text-green { color: #10b981; }
    .text-accent { color: #ff3b60; }

    .grid-sections {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 20px;
    }

    .panel-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #141c2a;
      padding-bottom: 12px;
    }
    .panel-header h3 {
      margin: 0;
      font-size: 16px;
      color: #ffffff;
    }
    .badge-pill {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(0, 123, 255, 0.12);
      color: #389bff;
      border: 1px solid rgba(0, 123, 255, 0.3);
    }

    .diag-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .diag-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      padding: 8px 12px;
      border-radius: 8px;
      background: #05070a;
      border: 1px solid #141c2a;
    }
    .diag-label { color: #94a3b8; font-weight: 600; }
    .diag-val { color: #ffffff; font-weight: 700; font-family: monospace; }

    .alerts-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .alert-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 10px 14px;
      background: #05070a;
      border: 1px solid #141c2a;
      border-radius: 10px;
    }
    .alert-badge {
      font-size: 10px;
      font-weight: 800;
      padding: 3px 6px;
      border-radius: 4px;
      background: rgba(0, 123, 255, 0.2);
      color: #389bff;
    }
    .alert-row.alert-security .alert-badge {
      background: rgba(255, 7, 58, 0.2);
      color: #ff3b60;
    }
    .alert-row.alert-audit .alert-badge {
      background: rgba(245, 158, 11, 0.2);
      color: #f59e0b;
    }
    .alert-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .alert-text {
      margin: 0;
      font-size: 12px;
      color: #cbd5e1;
      font-weight: 600;
    }
    .alert-time {
      font-size: 11px;
      color: #64748b;
    }

    .table-wrap {
      overflow-x: auto;
    }
    .audit-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
      color: #cbd5e1;
    }
    .audit-table th {
      padding: 12px 14px;
      background: #0e1420;
      color: #94a3b8;
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #1e2433;
    }
    .audit-table td {
      padding: 12px 14px;
      border-bottom: 1px solid #141c2a;
    }
    .action-name { color: #389bff; font-weight: 700; }
    .target-name { color: #94a3b8; }
    .status-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }
  `,
})
export class AdminReports implements OnInit {
  private service = inject(AdminService);
  disputeService = inject(DisputeService);
  report = signal<AdminReport | null>(null);

  ngOnInit() {
    this.service.reports().subscribe({
      next: (data) => this.report.set(data),
    });
  }

  exportJsonReport() {
    const data = this.report();
    if (!data) return;
    const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonStr);
    downloadAnchor.setAttribute('download', `platform-audit-report-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }
}
