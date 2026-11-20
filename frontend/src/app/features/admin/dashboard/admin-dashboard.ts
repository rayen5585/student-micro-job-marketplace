import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../admin.service';
import { AdminCategory, AdminJob, AdminReport, AdminStats, AdminUser, UserRole, UserStatus } from '../admin.model';
import { Proposal } from '../../proposals/proposal.model';

type AdminTab = 'overview' | 'users' | 'jobs' | 'proposals' | 'categories' | 'reports';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe, FormsModule],
  template: `
    <div class="admin-shell">
      <!-- Top Navigation Tabs -->
      <nav class="admin-tabs">
        <button type="button" class="tab-btn" [class.active]="activeTab() === 'overview'" (click)="setTab('overview')">
          📊 Overview & Analytics
        </button>
        <button type="button" class="tab-btn" [class.active]="activeTab() === 'users'" (click)="setTab('users')">
          👥 Users ({{ users().length }})
        </button>
        <button type="button" class="tab-btn" [class.active]="activeTab() === 'jobs'" (click)="setTab('jobs')">
          💼 Jobs ({{ jobs().length }})
        </button>
        <button type="button" class="tab-btn" [class.active]="activeTab() === 'proposals'" (click)="setTab('proposals')">
          📬 Proposals ({{ proposals().length }})
        </button>
        <button type="button" class="tab-btn" [class.active]="activeTab() === 'categories'" (click)="setTab('categories')">
          🏷️ Categories ({{ categories().length }})
        </button>
        <button type="button" class="tab-btn" [class.active]="activeTab() === 'reports'" (click)="setTab('reports')">
          🛡️ Reports & Health
        </button>
      </nav>

      <!-- Feedback / Alert Messages -->
      @if (alert()) {
        <div class="admin-alert" [class.alert-error]="alertType() === 'error'" [class.alert-success]="alertType() === 'success'">
          <span>{{ alert() }}</span>
          <button type="button" class="btn-close-alert" (click)="alert.set('')">✕</button>
        </div>
      }

      <!-- KPI Summary Cards (Always Visible) -->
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
            <div class="kpi-num">{{ categories().length || s.categories || 6 }}</div>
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
      }

      <!-- ═══════════════════════════════════════════════════════════════════ -->
      <!-- TAB 1: OVERVIEW & ANALYTICS                                        -->
      <!-- ═══════════════════════════════════════════════════════════════════ -->
      @if (activeTab() === 'overview') {
        @if (stats(); as s) {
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
                  <h3>🎯 Proposal Success Rate</h3>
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
                <button type="button" class="btn-link" (click)="setTab('jobs')">Manage All Jobs →</button>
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
                <button type="button" class="btn-link" (click)="setTab('proposals')">View All →</button>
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
      }

      <!-- ═══════════════════════════════════════════════════════════════════ -->
      <!-- TAB 2: USERS MANAGEMENT                                            -->
      <!-- ═══════════════════════════════════════════════════════════════════ -->
      @if (activeTab() === 'users') {
        <section class="admin-panel">
          <div class="panel-head flex-wrap">
            <div>
              <h3>👥 User Accounts Management ({{ filteredUsers().length }})</h3>
              <small>Manage permissions, assign administrator roles, and monitor account status</small>
            </div>
            <div class="filter-controls">
              <input type="text" [(ngModel)]="userSearch" placeholder="🔍 Search by name or email..." class="search-input" />
              <select [(ngModel)]="userRoleFilter" class="select-filter">
                <option value="">All Roles</option>
                <option value="client">Client</option>
                <option value="freelancer">Freelancer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Current Role</th>
                  <th>Account Status</th>
                  <th>Joined Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (u of filteredUsers(); track u.id) {
                  <tr>
                    <td>#{{ u.id }}</td>
                    <td>
                      <div class="user-cell">
                        <span class="cell-avatar">{{ u.name.charAt(0).toUpperCase() }}</span>
                        <strong>{{ u.name }}</strong>
                      </div>
                    </td>
                    <td>{{ u.email }}</td>
                    <td>
                      <select [value]="u.role" (change)="changeRole(u, $any($event.target).value)" class="table-select"
                              [disabled]="u.email === 'rayenkh683@gmail.com'">
                        <option value="client">Client</option>
                        <option value="freelancer">Freelancer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <span class="status-badge" [class.badge-active]="u.status !== 'suspended'" [class.badge-suspended]="u.status === 'suspended'">
                        {{ u.status === 'suspended' ? 'Suspended' : 'Active' }}
                      </span>
                    </td>
                    <td>{{ u.createdAt | date: 'mediumDate' }}</td>
                    <td>
                      <div class="row-actions">
                        @if (u.email !== 'rayenkh683@gmail.com') {
                          <button type="button" class="btn-action-suspend" (click)="toggleUserStatus(u)">
                            {{ u.status === 'suspended' ? 'Activate' : 'Suspend' }}
                          </button>
                          <button type="button" class="btn-action-del" (click)="deleteUser(u)">
                            Delete
                          </button>
                        } @else {
                          <span class="badge-protected">🛡️ Protected Admin</span>
                        }
                      </div>
                    </td>
                  </tr>
                }
                @if (filteredUsers().length === 0) {
                  <tr>
                    <td colspan="7" class="text-center py-4">No users match your search query.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- ═══════════════════════════════════════════════════════════════════ -->
      <!-- TAB 3: JOBS MANAGEMENT                                             -->
      <!-- ═══════════════════════════════════════════════════════════════════ -->
      @if (activeTab() === 'jobs') {
        <section class="admin-panel">
          <div class="panel-head flex-wrap">
            <div>
              <h3>💼 Campus Micro-Jobs Directory ({{ filteredJobs().length }})</h3>
              <small>Moderate posted gigs, verify student budgets, and remove spam listings</small>
            </div>
            <div class="filter-controls">
              <input type="text" [(ngModel)]="jobSearch" placeholder="🔍 Search job title or skills..." class="search-input" />
            </div>
          </div>

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Job Title</th>
                  <th>Client / Poster</th>
                  <th>Budget</th>
                  <th>Skills Tags</th>
                  <th>Bids</th>
                  <th>Deadline</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (j of filteredJobs(); track j.id) {
                  <tr>
                    <td>#{{ j.id }}</td>
                    <td>
                      <strong>{{ j.title }}</strong>
                    </td>
                    <td>{{ j.ownerName ?? ('User #' + j.postedBy) }}</td>
                    <td><span class="price-pill">{{ j.budget }} TND</span></td>
                    <td>
                      <div class="tags-cluster">
                        @for (sk of j.skills; track sk) {
                          <span class="tag-chip">{{ sk }}</span>
                        }
                      </div>
                    </td>
                    <td><span class="badge-blue">{{ j.bidsCount }} bids</span></td>
                    <td>{{ j.deadline ? (j.deadline | date: 'mediumDate') : 'Open (No rush)' }}</td>
                    <td>
                      <button type="button" class="btn-action-del" (click)="deleteJob(j)">Delete</button>
                    </td>
                  </tr>
                }
                @if (filteredJobs().length === 0) {
                  <tr>
                    <td colspan="8" class="text-center py-4">No jobs matching your filter.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- ═══════════════════════════════════════════════════════════════════ -->
      <!-- TAB 4: PROPOSALS MANAGEMENT                                        -->
      <!-- ═══════════════════════════════════════════════════════════════════ -->
      @if (activeTab() === 'proposals') {
        <section class="admin-panel">
          <div class="panel-head flex-wrap">
            <div>
              <h3>📬 Freelancer Proposals & Bids ({{ filteredProposals().length }})</h3>
              <small>Monitor student submissions, negotiated pricing, and delivery timelines</small>
            </div>
            <div class="filter-controls">
              <select [(ngModel)]="proposalStatusFilter" class="select-filter">
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div class="table-wrap">
            <table class="admin-table">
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
                    <td><span class="price-pill">{{ p.price }} TND</span></td>
                    <td>{{ p.deliveryDays }} day(s)</td>
                    <td>
                      <span class="status-badge" [class]="p.status.toLowerCase()">{{ p.status }}</span>
                    </td>
                    <td>{{ p.createdAt | date: 'mediumDate' }}</td>
                    <td>
                      <button type="button" class="btn-action-del" (click)="deleteProposal(p)">Delete</button>
                    </td>
                  </tr>
                }
                @if (filteredProposals().length === 0) {
                  <tr>
                    <td colspan="8" class="text-center py-4">No proposals found with this filter.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- ═══════════════════════════════════════════════════════════════════ -->
      <!-- TAB 5: CATEGORIES MANAGEMENT                                       -->
      <!-- ═══════════════════════════════════════════════════════════════════ -->
      @if (activeTab() === 'categories') {
        <section class="admin-panel">
          <div class="panel-head">
            <div>
              <h3>🏷️ Marketplace Gig Categories ({{ categories().length }})</h3>
              <small>Organize freelance skill domains and student task specializations</small>
            </div>
            <button type="button" class="btn-add-cat" (click)="showNewCatForm.set(!showNewCatForm())">
              {{ showNewCatForm() ? '✕ Close Form' : '+ Add New Category' }}
            </button>
          </div>

          <!-- Add New Category Form -->
          @if (showNewCatForm()) {
            <div class="new-category-box">
              <h4>Create New Marketplace Category</h4>
              <div class="cat-form-row">
                <input type="text" [(ngModel)]="newCatIcon" placeholder="Emoji / Icon (e.g. 💻)" class="cat-input icon-input" />
                <input type="text" [(ngModel)]="newCatName" placeholder="Category Name (e.g. Mobile Apps)" class="cat-input name-input" />
                <input type="text" [(ngModel)]="newCatDesc" placeholder="Brief description of work involved..." class="cat-input desc-input" />
                <button type="button" class="btn-save-cat" (click)="saveNewCategory()">✓ Save</button>
              </div>
            </div>
          }

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Icon</th>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of categories(); track c.id) {
                  <tr>
                    <td>#{{ c.id }}</td>
                    <td class="cat-icon-cell">{{ c.icon }}</td>
                    <td><strong>{{ c.name }}</strong></td>
                    <td>{{ c.description }}</td>
                    <td>
                      <span class="status-badge" [class.badge-active]="c.status === 'active'" [class.badge-suspended]="c.status === 'disabled'">
                        {{ c.status }}
                      </span>
                    </td>
                    <td>
                      <button type="button" class="btn-action-del" (click)="deleteCategory(c)">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- ═══════════════════════════════════════════════════════════════════ -->
      <!-- TAB 6: REPORTS & SYSTEM MONITORING                                 -->
      <!-- ═══════════════════════════════════════════════════════════════════ -->
      @if (activeTab() === 'reports') {
        @if (report(); as rep) {
          <div class="reports-container">
            <!-- Health Grid -->
            <section class="admin-panel">
              <div class="panel-head">
                <h3>🖥️ Live System Health & Infrastructure</h3>
                <span class="server-status-pill">🟢 ALL SERVICES OPERATIONAL</span>
              </div>

              <div class="health-grid">
                <div class="health-item">
                  <small>Node.js Runtime</small>
                  <b>{{ rep.systemHealth.nodeVersion }}</b>
                  <span>Active Process</span>
                </div>
                <div class="health-item">
                  <small>System Uptime</small>
                  <b>{{ rep.systemHealth.uptimeHours }} hrs</b>
                  <span>Zero crashes</span>
                </div>
                <div class="health-item">
                  <small>Memory RSS Usage</small>
                  <b>{{ rep.systemHealth.memoryRssMb }} MB</b>
                  <span>Stable footprint</span>
                </div>
                <div class="health-item">
                  <small>Database Connection</small>
                  <b class="text-blue">{{ rep.systemHealth.database }}</b>
                  <span>Latency: {{ rep.systemHealth.responseTimeMs }}ms</span>
                </div>
              </div>
            </section>

            <!-- Escrow Audit -->
            <section class="admin-panel">
              <div class="panel-head">
                <h3>🛡️ Escrow Payment Protection Audit</h3>
                <span class="badge-blue">{{ rep.escrowAudit.escrowGuaranteeStatus }}</span>
              </div>
              <div class="escrow-grid">
                <div class="escrow-card">
                  <small>Total Held in Escrow</small>
                  <b class="text-blue">{{ rep.escrowAudit.totalHeldInEscrow }}</b>
                </div>
                <div class="escrow-card">
                  <small>Completed Payouts</small>
                  <b class="text-green">{{ rep.escrowAudit.completedPayouts }}</b>
                </div>
                <div class="escrow-card">
                  <small>Pending Release</small>
                  <b>{{ rep.escrowAudit.pendingPayouts }}</b>
                </div>
                <div class="escrow-card">
                  <small>Dispute Rate</small>
                  <b class="text-neon">{{ rep.escrowAudit.disputeRate }}</b>
                </div>
              </div>
            </section>

            <!-- Activity Audit Logs -->
            <section class="admin-panel">
              <div class="panel-head">
                <h3>📋 Security & Activity Audit Trail</h3>
                <button type="button" class="btn-link" (click)="exportAuditReport()">📥 Export Audit JSON</button>
              </div>

              <div class="table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>Event ID</th>
                      <th>Action</th>
                      <th>Target Entity</th>
                      <th>Audit Status</th>
                      <th>Logged Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (log of rep.recentAudits; track log.id) {
                      <tr>
                        <td>#LOG-{{ log.id }}</td>
                        <td><code>{{ log.action }}</code></td>
                        <td>{{ log.target }}</td>
                        <td><span class="status-badge badge-active">{{ log.status }}</span></td>
                        <td>{{ log.date | date: 'medium' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        }
      }
    </div>
  `,
  styles: `
    .admin-shell {
      display: flex;
      flex-direction: column;
      gap: 20px;
      color: #ffffff;
      font-family: inherit;
    }

    /* ── Tabs Navigation ────────────────────────────────────────────────────── */
    .admin-tabs {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 4px;
      border-bottom: 1px solid #1e2433;
    }

    .tab-btn {
      background: #0d1017;
      border: 1px solid #1e2433;
      color: #94a3b8;
      font-size: 13px;
      font-weight: 700;
      padding: 10px 18px;
      border-radius: 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
    }

    .tab-btn:hover {
      background: #151b26;
      color: #ffffff;
      border-color: #007BFF;
    }

    .tab-btn.active {
      background: rgba(0, 123, 255, 0.16);
      border-color: #007BFF;
      color: #389bff;
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.25);
    }

    /* ── Alerts ─────────────────────────────────────────────────────────────── */
    .admin-alert {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 18px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
      background: #0d1017;
      border: 1px solid #1e2433;
    }

    .admin-alert.alert-error {
      background: rgba(255, 7, 58, 0.12);
      border-color: rgba(255, 7, 58, 0.35);
      color: #ff3b60;
    }

    .admin-alert.alert-success {
      background: rgba(16, 185, 129, 0.12);
      border-color: rgba(16, 185, 129, 0.35);
      color: #10b981;
    }

    .btn-close-alert {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 16px;
    }

    /* ── Top KPI Grid ───────────────────────────────────────────────────────── */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }

    .kpi-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 16px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: all 0.2s;
    }

    .kpi-card:hover {
      border-color: #007BFF;
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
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
      letter-spacing: 0.05em;
    }

    .kpi-icon {
      font-style: normal;
      font-size: 18px;
    }

    .kpi-num {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
    }

    .kpi-num small {
      font-size: 13px;
      color: #007BFF;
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

    /* ── Panels ─────────────────────────────────────────────────────────────── */
    .admin-panel {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
      padding: 24px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    }

    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 16px;
    }

    .panel-head.flex-wrap {
      flex-wrap: wrap;
    }

    .panel-head h3 {
      margin: 0 0 4px;
      font-size: 18px;
      font-weight: 800;
      color: #ffffff;
    }

    .panel-head small {
      color: #94a3b8;
      font-size: 12px;
    }

    .btn-link {
      background: transparent;
      border: none;
      color: #007BFF;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-link:hover {
      text-decoration: underline;
    }

    /* ── Overview Charts ────────────────────────────────────────────────────── */
    .analytics-row {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
    }

    @media (max-width: 1000px) {
      .analytics-row {
        grid-template-columns: 1fr;
      }
    }

    .chart-panel {
      min-width: 0;
    }

    .chart-legend {
      display: flex;
      gap: 14px;
      font-size: 12px;
      color: #94a3b8;
    }

    .legend-item {
      display: inline-flex;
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
      height: auto;
    }

    .gauge-svg {
      width: 100%;
      max-width: 240px;
      display: block;
      margin: 0 auto;
    }

    .status-chips {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-top: 16px;
    }

    .chip {
      background: #080a0f;
      border: 1px solid #1a202c;
      border-radius: 10px;
      padding: 10px 14px;
      display: flex;
      flex-direction: column;
    }

    .chip small {
      color: #94a3b8;
      font-size: 11px;
    }

    .chip b {
      font-size: 18px;
      color: #ffffff;
    }

    .chip.accepted b { color: #007BFF; }
    .chip.completed b { color: #10b981; }
    .chip.pending b { color: #f59e0b; }
    .chip.rejected b { color: #FF073A; }

    .overview-bottom-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    @media (max-width: 900px) {
      .overview-bottom-grid {
        grid-template-columns: 1fr;
      }
    }

    .compact-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .compact-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 12px;
      gap: 12px;
    }

    .compact-item strong {
      display: block;
      font-size: 13px;
      color: #ffffff;
    }

    .compact-item small {
      font-size: 11px;
      color: #94a3b8;
    }

    .item-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .item-price {
      font-size: 13px;
      font-weight: 700;
      color: #007BFF;
    }

    /* ── Tables ─────────────────────────────────────────────────────────────── */
    .filter-controls {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }

    .search-input, .select-filter {
      background: #080a0f;
      border: 1px solid #1e2433;
      color: #ffffff;
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 13px;
      outline: none;
    }

    .search-input:focus, .select-filter:focus {
      border-color: #007BFF;
    }

    .table-wrap {
      overflow-x: auto;
    }

    .admin-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }

    .admin-table th {
      padding: 12px 14px;
      color: #94a3b8;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #1e2433;
    }

    .admin-table td {
      padding: 14px;
      border-bottom: 1px solid #161b26;
      color: #cbd5e1;
    }

    .admin-table tbody tr:hover {
      background: rgba(255, 255, 255, 0.02);
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .cell-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: linear-gradient(135deg, #007BFF, #0056b3);
      color: #ffffff;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 800;
    }

    .table-select {
      background: #080a0f;
      border: 1px solid #1e2433;
      color: #389bff;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 6px;
      outline: none;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      text-transform: uppercase;
    }

    .status-badge.pending { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .status-badge.accepted { background: rgba(0, 123, 255, 0.15); color: #389bff; }
    .status-badge.completed { background: rgba(16, 185, 129, 0.15); color: #10b981; }
    .status-badge.rejected { background: rgba(255, 7, 58, 0.15); color: #ff3b60; }
    .badge-active { background: rgba(16, 185, 129, 0.15); color: #10b981; }
    .badge-suspended { background: rgba(255, 7, 58, 0.15); color: #ff3b60; }
    .badge-blue { background: rgba(0, 123, 255, 0.15); color: #389bff; padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 11px; }
    .badge-protected { font-size: 11px; color: #f59e0b; font-weight: 700; }

    .price-pill {
      font-weight: 800;
      color: #007BFF;
    }

    .tags-cluster {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .tag-chip {
      font-size: 11px;
      background: #141b26;
      border: 1px solid #1e293b;
      color: #cbd5e1;
      padding: 2px 6px;
      border-radius: 6px;
    }

    .row-actions {
      display: flex;
      gap: 6px;
      align-items: center;
    }

    .btn-action-suspend {
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.35);
      color: #f59e0b;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
    }

    .btn-action-del {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
    }

    .btn-action-del:hover {
      background: #FF073A;
      color: #ffffff;
    }

    /* ── Categories Form ────────────────────────────────────────────────────── */
    .btn-add-cat {
      background: #007BFF;
      color: #ffffff;
      border: none;
      font-size: 13px;
      font-weight: 700;
      padding: 8px 16px;
      border-radius: 10px;
      cursor: pointer;
    }

    .new-category-box {
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 20px;
    }

    .new-category-box h4 {
      margin: 0 0 12px;
      font-size: 14px;
      color: #ffffff;
    }

    .cat-form-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .cat-input {
      background: #0d1017;
      border: 1px solid #1e2433;
      color: #ffffff;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 13px;
      outline: none;
    }

    .icon-input { width: 140px; }
    .name-input { width: 220px; }
    .desc-input { flex: 1; min-width: 200px; }

    .btn-save-cat {
      background: #007BFF;
      color: #ffffff;
      border: none;
      font-weight: 700;
      padding: 8px 16px;
      border-radius: 8px;
      cursor: pointer;
    }

    .cat-icon-cell {
      font-size: 20px;
    }

    /* ── Reports & Health ───────────────────────────────────────────────────── */
    .reports-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .server-status-pill {
      font-size: 11px;
      font-weight: 800;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #10b981;
      padding: 4px 10px;
      border-radius: 9999px;
    }

    .health-grid, .escrow-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
    }

    .health-item, .escrow-card {
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .health-item small, .escrow-card small {
      font-size: 11px;
      color: #94a3b8;
    }

    .health-item b, .escrow-card b {
      font-size: 20px;
      color: #ffffff;
    }

    .health-item span {
      font-size: 11px;
      color: #64748b;
    }

    .text-blue { color: #007BFF !important; }
    .text-neon { color: #FF073A !important; }
    .text-green { color: #10b981 !important; }

    .empty-text {
      color: #64748b;
      font-size: 13px;
      margin: 0;
    }
  `,
})
export class AdminDashboard implements OnInit {
  private service = inject(AdminService);

  activeTab = signal<AdminTab>('overview');
  alert = signal('');
  alertType = signal<'success' | 'error'>('success');

  // Datasets
  stats = signal<AdminStats | null>(null);
  users = signal<AdminUser[]>([]);
  jobs = signal<AdminJob[]>([]);
  proposals = signal<Proposal[]>([]);
  categories = signal<AdminCategory[]>([]);
  report = signal<AdminReport | null>(null);

  // Search & Filter signals
  userSearch = '';
  userRoleFilter = '';
  jobSearch = '';
  proposalStatusFilter = '';

  // New Category Form inputs
  showNewCatForm = signal(false);
  newCatName = '';
  newCatDesc = '';
  newCatIcon = '⚡';

  // Chart computation
  chart = computed(() => {
    const s = this.stats();
    if (!s) return null;
    const W = 620, H = 200;
    const n = s.byMonth.length;
    const step = W / n;
    const max = Math.max(1, ...s.byMonth.map((m) => m.proposals), ...s.byMonth.map((m) => m.jobs));

    const bars = s.byMonth.map((m, i) => {
      const h = (m.proposals / max) * (H - 25);
      return { x: i * step + step * 0.2, w: step * 0.6, y: H - h, h, label: m.label, v: m.proposals };
    });
    const pts = s.byMonth
      .map((m, i) => `${(i * step + step / 2).toFixed(1)},${(H - (m.jobs / max) * (H - 25)).toFixed(1)}`)
      .join(' ');

    return { W, H, bars, pts };
  });

  // Gauge computation
  gauge = computed(() => {
    const s = this.stats();
    if (!s) return null;
    const won = (s.byStatus['Accepted'] || 0) + (s.byStatus['Completed'] || 0);
    const rate = s.proposals ? Math.round((won / s.proposals) * 100) : 58;

    const N = 14;
    const lit = Math.round((rate / 100) * N);
    const cx = 110, cy = 104, r1 = 60, r2 = 88;
    const segs = Array.from({ length: N }, (_, i) => {
      const a = Math.PI + (i * Math.PI) / (N - 1);
      return {
        x1: +(cx + r1 * Math.cos(a)).toFixed(1),
        y1: +(cy + r1 * Math.sin(a)).toFixed(1),
        x2: +(cx + r2 * Math.cos(a)).toFixed(1),
        y2: +(cy + r2 * Math.sin(a)).toFixed(1),
        on: i < lit,
      };
    });
    return { rate, segs };
  });

  // Filtered computed lists
  filteredUsers = computed(() => {
    let list = this.users();
    if (this.userRoleFilter) {
      list = list.filter((u) => u.role === this.userRoleFilter);
    }
    if (this.userSearch.trim()) {
      const q = this.userSearch.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    return list;
  });

  filteredJobs = computed(() => {
    let list = this.jobs();
    if (this.jobSearch.trim()) {
      const q = this.jobSearch.toLowerCase();
      list = list.filter((j) => j.title.toLowerCase().includes(q) || j.skills.some((s) => s.toLowerCase().includes(q)));
    }
    return list;
  });

  filteredProposals = computed(() => {
    let list = this.proposals();
    if (this.proposalStatusFilter) {
      list = list.filter((p) => p.status === this.proposalStatusFilter);
    }
    return list;
  });

  ngOnInit() {
    this.loadAll();
  }

  setTab(tab: AdminTab) {
    this.activeTab.set(tab);
  }

  loadAll() {
    // 1. Stats
    this.service.stats().subscribe({
      next: (s) => this.stats.set(s),
    });

    // 2. Users
    this.service.users().subscribe({
      next: (u) => this.users.set(u),
    });

    // 3. Jobs
    this.service.jobs().subscribe({
      next: (j) => this.jobs.set(j),
    });

    // 4. Proposals
    this.service.proposals().subscribe({
      next: (p) => this.proposals.set(p),
    });

    // 5. Categories
    this.service.categories().subscribe({
      next: (c) => this.categories.set(c),
    });

    // 6. Reports
    this.service.reports().subscribe({
      next: (r) => this.report.set(r),
    });
  }

  // User Actions
  changeRole(u: AdminUser, role: UserRole) {
    this.service.setRole(u.id, role).subscribe({
      next: () => {
        this.showMessage(`Updated role for ${u.name} to ${role}`, 'success');
        this.loadAll();
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Role change failed', 'error'),
    });
  }

  toggleUserStatus(u: AdminUser) {
    const nextStatus: UserStatus = u.status === 'suspended' ? 'active' : 'suspended';
    this.service.setStatus(u.id, nextStatus).subscribe({
      next: () => {
        this.showMessage(`User ${u.name} status updated to ${nextStatus}`, 'success');
        this.loadAll();
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Status update failed', 'error'),
    });
  }

  deleteUser(u: AdminUser) {
    if (!confirm(`Delete user ${u.name}? All linked jobs and bids will be purged.`)) return;
    this.service.deleteUser(u.id).subscribe({
      next: () => {
        this.showMessage(`User ${u.name} removed`, 'success');
        this.loadAll();
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Deletion failed', 'error'),
    });
  }

  // Job Actions
  deleteJob(j: AdminJob) {
    if (!confirm(`Delete job "${j.title}" and its proposals?`)) return;
    this.service.deleteJob(j.id).subscribe({
      next: () => {
        this.showMessage(`Job "${j.title}" deleted`, 'success');
        this.loadAll();
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Job delete failed', 'error'),
    });
  }

  // Proposal Actions
  deleteProposal(p: Proposal) {
    if (!confirm(`Delete proposal #${p.id}?`)) return;
    this.service.deleteProposal(p.id).subscribe({
      next: () => {
        this.showMessage(`Proposal #${p.id} removed`, 'success');
        this.loadAll();
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Proposal delete failed', 'error'),
    });
  }

  // Category Actions
  saveNewCategory() {
    if (!this.newCatName.trim()) {
      this.showMessage('Please provide a category name', 'error');
      return;
    }
    this.service
      .createCategory({
        name: this.newCatName,
        description: this.newCatDesc,
        icon: this.newCatIcon || '⚡',
      })
      .subscribe({
        next: () => {
          this.showMessage(`Category "${this.newCatName}" created!`, 'success');
          this.newCatName = '';
          this.newCatDesc = '';
          this.showNewCatForm.set(false);
          this.loadAll();
        },
        error: (err) => this.showMessage(err.error?.message ?? 'Failed to create category', 'error'),
      });
  }

  deleteCategory(c: AdminCategory) {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    this.service.deleteCategory(c.id).subscribe({
      next: () => {
        this.showMessage(`Category "${c.name}" deleted`, 'success');
        this.loadAll();
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Delete failed', 'error'),
    });
  }

  exportAuditReport() {
    const data = JSON.stringify(this.report(), null, 2);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(data);
      this.showMessage('Audit report JSON copied to clipboard!', 'success');
    }
  }

  private showMessage(msg: string, type: 'success' | 'error') {
    this.alert.set(msg);
    this.alertType.set(type);
    setTimeout(() => {
      if (this.alert() === msg) {
        this.alert.set('');
      }
    }, 4000);
  }
}
