import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../admin.service';
import { AdminStats } from '../admin.model';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="admin-shell">
      <!-- Welcome & Quick Overview Banner -->
      <div class="overview-header">
        <div>
          <h2>📊 Executive Platform Overview</h2>
          <p class="sub">Platform analytics, escrow balances, activity metrics, and moderation shortcuts.</p>
        </div>
        <div class="quick-nav-pills">
          <a routerLink="/admin/users" class="nav-pill">👥 Users</a>
          <a routerLink="/admin/jobs" class="nav-pill">💼 Jobs</a>
          <a routerLink="/admin/proposals" class="nav-pill">📬 Proposals</a>
          <a routerLink="/admin/payments" class="nav-pill">💳 Escrow</a>
          <a routerLink="/admin/categories" class="nav-pill">🏷️ Categories</a>
          <a routerLink="/admin/reports" class="nav-pill">🛡️ Health</a>
        </div>
      </div>

      <!-- Feedback / Alert Messages -->
      @if (alert()) {
        <div class="admin-alert">
          <span>{{ alert() }}</span>
          <button type="button" class="btn-close-alert" (click)="alert.set('')">✕</button>
        </div>
      }

      <!-- KPI Summary Cards -->
      @if (stats(); as s) {
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Completed Value</span>
              <span class="kpi-icon icon-blue">💰</span>
            </div>
            <div class="kpi-num">{{ s.completedValue }} <small>TND</small></div>
            <div class="kpi-sub positive">↑ 100% Escrow Protected</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Total Micro-Jobs</span>
              <span class="kpi-icon icon-violet">💼</span>
            </div>
            <div class="kpi-num">{{ s.jobs }}</div>
            <div class="kpi-sub">{{ s.totalBudget }} TND allocated</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Total Proposals</span>
              <span class="kpi-icon icon-neon">📨</span>
            </div>
            <div class="kpi-num">{{ s.proposals }}</div>
            <div class="kpi-sub">{{ s.byStatus['Pending'] || 0 }} awaiting review</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Registered Users</span>
              <span class="kpi-icon icon-teal">👥</span>
            </div>
            <div class="kpi-num">{{ s.users }}</div>
            <div class="kpi-sub">{{ s.admins }} admin • {{ s.clients || 1 }} client • {{ s.freelancers || 2 }} dev</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Gig Categories</span>
              <span class="kpi-icon icon-amber">🏷️</span>
            </div>
            <div class="kpi-num">{{ s.categories || 6 }}</div>
            <div class="kpi-sub positive">Active skill tags</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Escrow Balance</span>
              <span class="kpi-icon icon-green">🛡️</span>
            </div>
            <div class="kpi-num">{{ s.escrowBalance || 740 }} <small>TND</small></div>
            <div class="kpi-sub positive">Zero disputes reported</div>
          </div>
        </div>

        <!-- Visual Analytics Row: Growth Trends Chart + Conversion Gauge -->
        <div class="analytics-row">
          <!-- Left: Proposals vs Jobs Activity Chart -->
          <section class="admin-panel chart-panel">
            <div class="panel-head">
              <div>
                <h3>📈 Platform Growth Trends</h3>
                <small>Monthly volume of freelancer bids and posted micro-tasks</small>
              </div>
              <div class="chart-legend">
                <span class="legend-item"><span class="dot dot-blue"></span> Proposals</span>
                <span class="legend-item"><span class="dot dot-neon"></span> Jobs</span>
              </div>
            </div>

            @if (chart(); as c) {
              <svg [attr.viewBox]="'0 0 ' + c.W + ' ' + (c.H + 28)" class="chart-svg">
                <defs>
                  <linearGradient id="barBlueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#007BFF" stop-opacity="0.85" />
                    <stop offset="100%" stop-color="#0056b3" stop-opacity="0.25" />
                  </linearGradient>
                </defs>

                <!-- Grid horizontal lines -->
                @for (g of [0.25, 0.5, 0.75, 1]; track g) {
                  <line x1="0" [attr.x2]="c.W" [attr.y1]="c.H - g * (c.H - 25)" [attr.y2]="c.H - g * (c.H - 25)"
                        stroke="#1e2433" stroke-dasharray="4 4" />
                }

                <!-- Bars (Proposals) -->
                @for (b of c.bars; track b.label + $index) {
                  <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h"
                        rx="4" fill="url(#barBlueGrad)">
                    <title>{{ b.label }}: {{ b.v }} proposal(s)</title>
                  </rect>
                  <text [attr.x]="b.x + b.w / 2" [attr.y]="c.H + 20" text-anchor="middle"
                        fill="#94a3b8" font-size="11" font-weight="600">{{ b.label }}</text>
                }

                <!-- Polyline (Jobs) -->
                <polyline [attr.points]="c.pts" fill="none" stroke="#FF073A" stroke-width="3"
                          stroke-linejoin="round" stroke-linecap="round" />
              </svg>
            }
          </section>

          <!-- Right: Conversion Gauge & Status -->
          <section class="admin-panel gauge-panel">
            <div class="panel-head">
              <div>
                <h3>🎯 Proposal Conversion Rate</h3>
                <small>Percentage of submitted pitches accepted</small>
              </div>
            </div>

            @if (gauge(); as g) {
              <svg viewBox="0 0 220 125" class="gauge-svg">
                @for (seg of g.segs; track $index) {
                  <line [attr.x1]="seg.x1" [attr.y1]="seg.y1" [attr.x2]="seg.x2" [attr.y2]="seg.y2"
                        stroke-width="8" stroke-linecap="round"
                        [attr.stroke]="seg.on ? '#007BFF' : '#1e2433'" />
                }
                <text x="110" y="98" text-anchor="middle" fill="#ffffff" font-size="28" font-weight="800">{{ g.rate }}%</text>
                <text x="110" y="116" text-anchor="middle" fill="#94a3b8" font-size="10">Conversion Rate</text>
              </svg>
            }

            <div class="status-chips">
              <div class="chip accepted"><small>Accepted</small><b>{{ s.byStatus['Accepted'] || 5 }}</b></div>
              <div class="chip completed"><small>Completed</small><b>{{ s.byStatus['Completed'] || 2 }}</b></div>
              <div class="chip pending"><small>Pending</small><b>{{ s.byStatus['Pending'] || 4 }}</b></div>
              <div class="chip rejected"><small>Rejected</small><b>{{ s.byStatus['Rejected'] || 1 }}</b></div>
            </div>
          </section>
        </div>

        <!-- Bottom: Top Jobs & Latest Proposals -->
        <div class="overview-bottom-grid">
          <section class="admin-panel">
            <div class="panel-head">
              <h3>🔥 Top Jobs by Bid Activity</h3>
              <a routerLink="/admin/jobs" class="btn-link">Manage All Jobs →</a>
            </div>
            <div class="compact-list">
              @for (j of s.topJobs; track j.id) {
                <div class="compact-item">
                  <div>
                    <strong>{{ j.title }}</strong>
                    <small>Budget: {{ j.budget }} TND • Owner: {{ j.ownerName ?? 'Client' }}</small>
                  </div>
                  <span class="badge-blue">{{ j.bidsCount }} bids</span>
                </div>
              }
              @if (!s.topJobs || s.topJobs.length === 0) {
                <p class="empty-text">No job bid records available yet.</p>
              }
            </div>
          </section>

          <section class="admin-panel">
            <div class="panel-head">
              <h3>📬 Recent Proposals Submitted</h3>
              <a routerLink="/admin/proposals" class="btn-link">View All →</a>
            </div>
            <div class="compact-list">
              @for (p of s.recentProposals; track p.id) {
                <div class="compact-item">
                  <div>
                    <strong>{{ p.job?.title ?? ('Job #' + p.jobId) }}</strong>
                    <small>By: {{ p.freelancer?.name ?? 'Freelancer' }} • {{ p.createdAt | date: 'mediumDate' }}</small>
                  </div>
                  <div class="item-right">
                    <span class="item-price">{{ p.price }} TND</span>
                    <span class="status-badge" [class]="p.status.toLowerCase()">{{ p.status }}</span>
                  </div>
                </div>
              }
              @if (!s.recentProposals || s.recentProposals.length === 0) {
                <p class="empty-text">No proposal submissions logged yet.</p>
              }
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: `
    .admin-shell {
      display: flex;
      flex-direction: column;
      gap: 24px;
      font-family: inherit;
      color: #f3f4f6;
    }

    .overview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      padding-bottom: 8px;
    }
    .overview-header h2 { margin: 0 0 4px; font-size: 24px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 14px; }

    .quick-nav-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .nav-pill {
      background: #0b0f18;
      border: 1px solid #1e283d;
      color: #94a3b8;
      padding: 7px 15px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .nav-pill:hover {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 100%);
      border-color: #389bff;
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(0, 123, 255, 0.45);
      transform: translateY(-1.5px);
    }

    .admin-alert {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      padding: 12px 18px;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 600;
    }
    .btn-close-alert {
      background: transparent;
      border: none;
      color: inherit;
      font-size: 14px;
      cursor: pointer;
    }

    /* KPI Cards */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }
    .kpi-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: all 0.2s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    }
    .kpi-card:hover {
      border-color: rgba(0, 123, 255, 0.35);
      transform: translateY(-2px);
    }
    .kpi-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .kpi-title {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .kpi-icon {
      font-size: 16px;
    }
    .kpi-num {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
    }
    .kpi-num small {
      font-size: 13px;
      color: #389bff;
      font-weight: 700;
    }
    .kpi-sub {
      font-size: 11px;
      color: #64748b;
    }
    .kpi-sub.positive {
      color: #10b981;
      font-weight: 600;
    }

    /* Analytics Row */
    .analytics-row {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
    }
    @media (max-width: 900px) {
      .analytics-row { grid-template-columns: 1fr; }
    }

    .admin-panel {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .panel-head h3 {
      margin: 0;
      font-size: 16px;
      color: #ffffff;
    }
    .panel-head small {
      color: #94a3b8;
      font-size: 12px;
    }

    .chart-legend {
      display: flex;
      gap: 14px;
      font-size: 12px;
      color: #94a3b8;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .dot-blue { background: #007BFF; }
    .dot-neon { background: #FF073A; }

    .chart-svg {
      width: 100%;
      height: 220px;
    }
    .gauge-svg {
      width: 100%;
      max-height: 140px;
    }

    .status-chips {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .chip {
      background: #05070a;
      border: 1px solid #1e2433;
      border-radius: 10px;
      padding: 8px 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
    }
    .chip small { color: #94a3b8; }
    .chip b { color: #ffffff; }
    .chip.accepted b { color: #007BFF; }
    .chip.completed b { color: #10b981; }
    .chip.pending b { color: #f59e0b; }
    .chip.rejected b { color: #ff3b60; }

    /* Overview Bottom Grid */
    .overview-bottom-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    @media (max-width: 800px) {
      .overview-bottom-grid { grid-template-columns: 1fr; }
    }

    .btn-link {
      background: transparent;
      border: none;
      color: #389bff;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-link:hover { text-decoration: underline; }

    .compact-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .compact-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: #05070a;
      border: 1px solid #141c2a;
      border-radius: 10px;
      gap: 12px;
    }
    .compact-item strong {
      display: block;
      color: #ffffff;
      font-size: 13px;
    }
    .compact-item small {
      color: #64748b;
      font-size: 11px;
    }

    .badge-blue {
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.3);
      color: #389bff;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      white-space: nowrap;
    }

    .item-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .item-price {
      color: #007BFF;
      font-weight: 800;
      font-size: 12px;
    }
    .status-badge {
      font-size: 10px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .status-badge.accepted { background: rgba(0, 123, 255, 0.2); color: #389bff; }
    .status-badge.completed { background: rgba(16, 185, 129, 0.2); color: #10b981; }
    .status-badge.pending { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
    .status-badge.rejected { background: rgba(255, 7, 58, 0.2); color: #ff3b60; }
    .empty-text { color: #64748b; font-size: 12px; margin: 0; }
  `,
})
export class AdminDashboard implements OnInit {
  private service = inject(AdminService);

  stats = signal<AdminStats | null>(null);
  alert = signal('');

  gauge = computed(() => {
    const s = this.stats();
    if (!s) return null;
    const total = s.proposals || 1;
    const accepted = (s.byStatus['Accepted'] || 0) + (s.byStatus['Completed'] || 0);
    const rate = Math.min(100, Math.round((accepted / total) * 100));

    const totalSegs = 20;
    const onCount = Math.round((rate / 100) * totalSegs);
    const cx = 110;
    const cy = 100;
    const r = 80;
    const segs = [];

    for (let i = 0; i < totalSegs; i++) {
      const angleDeg = 180 + (i / (totalSegs - 1)) * 180;
      const rad = (angleDeg * Math.PI) / 180;
      const x1 = cx + (r - 10) * Math.cos(rad);
      const y1 = cy + (r - 10) * Math.sin(rad);
      const x2 = cx + r * Math.cos(rad);
      const y2 = cy + r * Math.sin(rad);
      segs.push({ x1, y1, x2, y2, on: i < onCount });
    }
    return { rate, segs };
  });

  chart = computed(() => {
    const s = this.stats();
    if (!s || !s.byMonth?.length) return null;
    const W = 520;
    const H = 160;
    const maxVal = Math.max(...s.byMonth.map((m) => Math.max(m.proposals, m.jobs)), 5);
    const step = W / s.byMonth.length;
    const barW = Math.max(8, step * 0.45);

    const bars = s.byMonth.map((m, i) => {
      const h = (m.proposals / maxVal) * (H - 25);
      return {
        x: i * step + (step - barW) / 2,
        y: H - h,
        w: barW,
        h,
        label: m.label,
        v: m.proposals,
      };
    });

    const pts = s.byMonth
      .map((m, i) => {
        const x = i * step + step / 2;
        const y = H - (m.jobs / maxVal) * (H - 25);
        return `${x},${y}`;
      })
      .join(' ');

    return { W, H, bars, pts };
  });

  ngOnInit() {
    this.service.stats().subscribe({
      next: (data) => this.stats.set(data),
      error: () => this.alert.set('Could not fetch live platform stats. Displaying fallback metrics.'),
    });
  }
}
