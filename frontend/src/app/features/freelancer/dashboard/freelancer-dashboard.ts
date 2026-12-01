import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProposalService } from '../../proposals/proposal.service';
import { SocialService } from '../../proposals/social.service';
import { Proposal, ProposalStatus, AppNotification } from '../../proposals/proposal.model';
import { CurrentUser } from '../../../core/services/current-user';

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  description: string;
  link: string;
  tags: string[];
  date: string;
}

export interface PayoutRecord {
  id: string;
  date: string;
  amount: number;
  method: 'Bank Transfer' | 'Flouci' | 'D17' | 'PayPal';
  status: 'Completed' | 'Processing';
  reference: string;
}

@Component({
  selector: 'app-freelancer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  template: `
    <div class="freelancer-shell">
      <!-- Header Banner -->
      <div class="dash-header">
        <div class="header-left">
          <div class="badge-role">⚡ FREELANCER WORKSPACE</div>
          <h1 class="header-title">Welcome back, {{ freelancerName() }}</h1>
          <p class="header-sub">
            Track your proposals, active micro-jobs, escrow earnings, and showcase your best student work.
          </p>
        </div>

        <div class="header-actions">
          <a routerLink="/search" class="btn btn-primary">
            🔍 Browse Available Gigs
          </a>
          <button type="button" class="btn btn-outline" (click)="activeTab.set('portfolio'); openAddProjectModal()">
            ➕ Add Portfolio Project
          </button>
        </div>
      </div>

      <!-- Alert Banner if any -->
      @if (alertMessage()) {
        <div class="alert-banner" [class.success]="alertType() === 'success'" [class.error]="alertType() === 'error'">
          <span>{{ alertMessage() }}</span>
          <button type="button" class="btn-close-alert" (click)="alertMessage.set('')">✕</button>
        </div>
      }

      <!-- Top KPI Metric Cards -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Earned</span>
            <span class="kpi-icon icon-green">💰</span>
          </div>
          <div class="kpi-value">{{ totalEarnings() }} <span class="kpi-unit">TND</span></div>
          <div class="kpi-sub positive">↑ Released from completed jobs</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">In Escrow</span>
            <span class="kpi-icon icon-blue">🛡️</span>
          </div>
          <div class="kpi-value">{{ inEscrowEarnings() }} <span class="kpi-unit">TND</span></div>
          <div class="kpi-sub info">● {{ activeContractsCount() }} active contract(s)</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Proposals</span>
            <span class="kpi-icon icon-amber">📬</span>
          </div>
          <div class="kpi-value">{{ pendingProposalsCount() }}</div>
          <div class="kpi-sub">{{ totalProposalsCount() }} submitted overall</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Proposal Win Rate</span>
            <span class="kpi-icon icon-purple">🎯</span>
          </div>
          <div class="kpi-value">{{ winRate() }}%</div>
          <div class="kpi-sub positive">↑ Above platform average</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Job Completion</span>
            <span class="kpi-icon icon-teal">⚡</span>
          </div>
          <div class="kpi-value">100%</div>
          <div class="kpi-sub positive">★ 5.0 / 5.0 client feedback</div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="nav-tabs-bar">
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'overview'"
          (click)="activeTab.set('overview')">
          📊 Dashboard Overview
        </button>
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'proposals'"
          (click)="activeTab.set('proposals')">
          📬 Proposals & Applications ({{ proposals().length }})
        </button>
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'earnings'"
          (click)="activeTab.set('earnings')">
          💰 Earnings & Payouts
        </button>
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'portfolio'"
          (click)="activeTab.set('portfolio')">
          🎨 Portfolio & Showcase ({{ portfolioItems().length }})
        </button>
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'notifications'"
          (click)="activeTab.set('notifications')">
          🔔 Notifications & Messages
          @if (unreadNotifsCount() > 0) {
            <span class="tab-badge">{{ unreadNotifsCount() }}</span>
          }
        </button>
      </div>

      <!-- TAB 1: OVERVIEW & ACTIVE WORK -->
      @if (activeTab() === 'overview') {
        <div class="grid-two-cols">
          <!-- Active Jobs Section -->
          <div class="content-panel">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">💼 Active & Accepted Contracts</h2>
                <p class="panel-subtitle">Jobs you are currently working on with protected client escrow.</p>
              </div>
              <span class="pill-counter">{{ acceptedProposals().length }} in progress</span>
            </div>

            @if (acceptedProposals().length === 0) {
              <div class="empty-state">
                <span class="empty-icon">📂</span>
                <h3>No active contracts right now</h3>
                <p>Browse available student micro-jobs and submit proposals to start earning.</p>
                <a routerLink="/search" class="btn btn-primary btn-sm">Find Micro-Jobs</a>
              </div>
            } @else {
              <div class="contracts-list">
                @for (item of acceptedProposals(); track item.id) {
                  <div class="contract-card">
                    <div class="contract-header">
                      <div>
                        <h4 class="contract-title">{{ item.job?.title || 'Micro-Job #' + item.jobId }}</h4>
                        <span class="badge-status accepted">● In Progress</span>
                      </div>
                      <div class="contract-price">{{ item.price }} TND</div>
                    </div>

                    <p class="contract-snippet">{{ item.coverLetter | slice:0:140 }}...</p>

                    <div class="contract-footer">
                      <div class="contract-meta">
                        <span>⏳ Delivery: <strong>{{ item.deliveryDays }} days</strong></span>
                        <span>📅 Accepted: <strong>{{ item.createdAt | date:'shortDate' }}</strong></span>
                      </div>
                      <div class="contract-actions">
                        <a [routerLink]="['/proposals/chat', item.id]" class="btn btn-outline btn-xs">
                          💬 Message Client
                        </a>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Profile Stats & Quick Actions -->
          <div class="content-panel">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">⭐ Freelancer Profile Power</h2>
                <p class="panel-subtitle">Performance benchmarks and reputation metrics.</p>
              </div>
            </div>

            <div class="stats-box-grid">
              <div class="stat-mini-card">
                <span class="stat-mini-num">100%</span>
                <span class="stat-mini-label">On-Time Delivery</span>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: 100%;"></div>
                </div>
              </div>

              <div class="stat-mini-card">
                <span class="stat-mini-num">&lt; 1 hr</span>
                <span class="stat-mini-label">Response Time</span>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: 95%;"></div>
                </div>
              </div>

              <div class="stat-mini-card">
                <span class="stat-mini-num">5.0 / 5</span>
                <span class="stat-mini-label">Client Rating</span>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: 100%;"></div>
                </div>
              </div>

              <div class="stat-mini-card">
                <span class="stat-mini-num">{{ portfolioItems().length }}</span>
                <span class="stat-mini-label">Portfolio Items</span>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: 80%;"></div>
                </div>
              </div>
            </div>

            <!-- Profile Checklist -->
            <div class="profile-tips-card">
              <h4 class="tips-title">🚀 Growth Tips for Student Freelancers</h4>
              <ul class="tips-list">
                <li class="tip-done">✓ Verified Student Account</li>
                <li class="tip-done">✓ Payment & Escrow Wallet Ready</li>
                <li [class.tip-done]="portfolioItems().length >= 3">
                  {{ portfolioItems().length >= 3 ? '✓' : '○' }} Add at least 3 portfolio projects ({{ portfolioItems().length }}/3)
                </li>
                <li [class.tip-done]="totalProposalsCount() >= 5">
                  {{ totalProposalsCount() >= 5 ? '✓' : '○' }} Submit at least 5 proposals ({{ totalProposalsCount() }}/5)
                </li>
              </ul>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: PROPOSALS & APPLIED JOBS -->
      @if (activeTab() === 'proposals') {
        <div class="content-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">📬 Proposal Management & Tracking</h2>
              <p class="panel-subtitle">Review all your submitted proposals, track status updates, and manage bids.</p>
            </div>

            <!-- Filter Pills -->
            <div class="filter-pills">
              <button
                type="button"
                class="filter-pill"
                [class.active]="proposalFilter() === 'ALL'"
                (click)="proposalFilter.set('ALL')">
                All ({{ proposals().length }})
              </button>
              <button
                type="button"
                class="filter-pill"
                [class.active]="proposalFilter() === 'Pending'"
                (click)="proposalFilter.set('Pending')">
                Pending ({{ pendingProposalsCount() }})
              </button>
              <button
                type="button"
                class="filter-pill"
                [class.active]="proposalFilter() === 'Accepted'"
                (click)="proposalFilter.set('Accepted')">
                Accepted ({{ acceptedProposals().length }})
              </button>
              <button
                type="button"
                class="filter-pill"
                [class.active]="proposalFilter() === 'Completed'"
                (click)="proposalFilter.set('Completed')">
                Completed ({{ completedProposals().length }})
              </button>
            </div>
          </div>

          @if (loadingProposals()) {
            <div class="loading-state">
              <div class="spinner"></div>
              <span>Loading your proposals...</span>
            </div>
          } @else if (filteredProposals().length === 0) {
            <div class="empty-state">
              <span class="empty-icon">📭</span>
              <h3>No proposals match this filter</h3>
              <p>Explore micro-jobs matching your skills and send personalized proposals.</p>
              <a routerLink="/search" class="btn btn-primary btn-sm">Browse Micro-Jobs</a>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Bid Price</th>
                    <th>Delivery</th>
                    <th>Status</th>
                    <th>Submitted On</th>
                    <th style="text-align: right;">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (prop of filteredProposals(); track prop.id) {
                    <tr>
                      <td>
                        <div class="job-title-cell">
                          <span class="cell-primary">{{ prop.job?.title || 'Micro-Job #' + prop.jobId }}</span>
                          <span class="cell-sub">{{ prop.coverLetter | slice:0:70 }}...</span>
                        </div>
                      </td>
                      <td>
                        <span class="price-tag">{{ prop.price }} TND</span>
                      </td>
                      <td>
                        <span class="text-muted">{{ prop.deliveryDays }} days</span>
                      </td>
                      <td>
                        <span class="badge-status" [ngClass]="prop.status.toLowerCase()">
                          {{ prop.status }}
                        </span>
                      </td>
                      <td>
                        <span class="text-muted">{{ prop.createdAt | date:'mediumDate' }}</span>
                      </td>
                      <td style="text-align: right;">
                        <div class="action-buttons-cell">
                          <a [routerLink]="['/proposals/chat', prop.id]" class="btn btn-outline btn-xs" title="Chat with Client">
                            💬 Chat
                          </a>
                          @if (prop.status === 'Pending') {
                            <button
                              type="button"
                              class="btn btn-danger-outline btn-xs"
                              (click)="withdrawProposal(prop.id)"
                              title="Withdraw proposal">
                              Withdraw
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }

      <!-- TAB 3: EARNINGS & ESCROW -->
      @if (activeTab() === 'earnings') {
        <div class="content-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">💰 Earnings Overview & Payouts</h2>
              <p class="panel-subtitle">Transparent financial breakdown protected by our Escrow milestone system.</p>
            </div>

            <button type="button" class="btn btn-primary" (click)="showWithdrawModal.set(true)">
              💳 Request Payout
            </button>
          </div>

          <!-- Financial Summary Cards -->
          <div class="finance-grid">
            <div class="finance-card">
              <span class="finance-title">Available for Withdrawal</span>
              <div class="finance-amount highlight-green">{{ availableBalance() }} <small>TND</small></div>
              <p class="finance-desc">Ready to transfer to your bank, D17, or Flouci wallet.</p>
            </div>

            <div class="finance-card">
              <span class="finance-title">Pending in Escrow</span>
              <div class="finance-amount highlight-blue">{{ inEscrowEarnings() }} <small>TND</small></div>
              <p class="finance-desc">Locked securely in platform escrow until job completion.</p>
            </div>

            <div class="finance-card">
              <span class="finance-title">Lifetime Earned</span>
              <div class="finance-amount">{{ totalEarnings() }} <small>TND</small></div>
              <p class="finance-desc">Across all completed student micro-jobs.</p>
            </div>
          </div>

          <!-- Monthly Earnings Visual Chart -->
          <div style="background:#0d121f; border:1px solid #1e283d; border-radius:16px; padding:20px; margin-bottom:24px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
              <h3 class="section-subtitle" style="margin:0;">📈 Monthly Earnings Trend (TND)</h3>
              <span style="font-size:12px; color:#34d399; font-weight:700;">+28% vs last month</span>
            </div>
            <svg viewBox="0 0 600 140" style="width:100%; height:140px; overflow:visible;">
              @for (bar of monthlyEarningsChart; track bar.month; let i = $index) {
                <g [attr.transform]="'translate(' + (i * 98 + 20) + ', 0)'">
                  <rect
                    [attr.y]="110 - (bar.amount / 3)"
                    width="44"
                    [attr.height]="bar.amount / 3"
                    rx="6"
                    fill="#007BFF"
                    opacity="0.85" />
                  <text x="22" [attr.y]="104 - (bar.amount / 3)" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">{{ bar.amount }}</text>
                  <text x="22" y="132" text-anchor="middle" fill="#94a3b8" font-size="11">{{ bar.month }}</text>
                </g>
              }
            </svg>
          </div>

          <!-- Payout History -->
          <div class="payout-section">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:10px;">
              <h3 class="section-subtitle" style="margin:0;">Recent Payout Transactions</h3>
              <button type="button" class="btn btn-outline btn-xs" (click)="exportPayoutsCsv()">
                📥 Export CSV
              </button>
            </div>
            <div class="table-responsive">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Reference</th>
                    <th>Payment Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (payout of payoutHistory(); track payout.id) {
                    <tr>
                      <td>{{ payout.date }}</td>
                      <td><code>{{ payout.reference }}</code></td>
                      <td>{{ payout.method }}</td>
                      <td><strong>{{ payout.amount }} TND</strong></td>
                      <td>
                        <span class="badge-status accepted">{{ payout.status }}</span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 4: PORTFOLIO MANAGEMENT -->
      @if (activeTab() === 'portfolio') {
        <div class="content-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">🎨 Student Portfolio & Showcase</h2>
              <p class="panel-subtitle">Present your projects, code repositories, and achievements to stand out to clients.</p>
            </div>

            <button type="button" class="btn btn-primary" (click)="openAddProjectModal()">
              ➕ Add New Project
            </button>
          </div>

          @if (portfolioItems().length === 0) {
            <div class="empty-state">
              <span class="empty-icon">🎨</span>
              <h3>No portfolio items yet</h3>
              <p>Clients are 4x more likely to hire freelancers with sample projects and repositories.</p>
              <button type="button" class="btn btn-primary btn-sm" (click)="openAddProjectModal()">
                Add First Project
              </button>
            </div>
          } @else {
            <div class="portfolio-grid">
              @for (item of portfolioItems(); track item.id) {
                <div class="portfolio-card">
                  <div class="portfolio-card-top">
                    <span class="portfolio-category">{{ item.category }}</span>
                    <button type="button" class="btn-delete-card" (click)="deletePortfolioItem(item.id)" title="Remove project">
                      ✕
                    </button>
                  </div>

                  <h3 class="portfolio-title">{{ item.title }}</h3>
                  <p class="portfolio-desc">{{ item.description }}</p>

                  <div class="portfolio-tags">
                    @for (tag of item.tags; track tag) {
                      <span class="tag-pill">#{{ tag }}</span>
                    }
                  </div>

                  <div class="portfolio-card-footer">
                    <span class="portfolio-date">{{ item.date }}</span>
                    @if (item.link) {
                      <a [href]="item.link" target="_blank" rel="noopener noreferrer" class="portfolio-link">
                        View Project ↗
                      </a>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }

      <!-- TAB 5: NOTIFICATIONS & MESSAGES -->
      @if (activeTab() === 'notifications') {
        <div class="content-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">🔔 Direct Notifications & Client Alerts</h2>
              <p class="panel-subtitle">Stay alerted about new proposal responses, contract acceptances, and payments.</p>
            </div>

            @if (notifications().length > 0) {
              <button type="button" class="btn btn-outline btn-sm" (click)="markAllNotificationsRead()">
                ✓ Mark all as read
              </button>
            }
          </div>

          @if (notifications().length === 0) {
            <div class="empty-state">
              <span class="empty-icon">🔕</span>
              <h3>No notifications yet</h3>
              <p>You'll see real-time updates when clients review your proposals or send messages.</p>
            </div>
          } @else {
            <div class="notifs-list">
              @for (notif of notifications(); track notif.id) {
                <div class="notif-item" [class.unread]="!notif.isRead">
                  <div class="notif-icon-col">
                    <span class="notif-dot" [class.active]="!notif.isRead"></span>
                  </div>
                  <div class="notif-content-col">
                    <p class="notif-text">{{ notif.message }}</p>
                    <span class="notif-date">{{ notif.createdAt | date:'medium' }}</span>
                  </div>
                  <div class="notif-action-col">
                    @if (!notif.isRead) {
                      <button type="button" class="btn-read-check" (click)="markNotificationRead(notif.id)">
                        Mark read
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }

      <!-- MODAL: ADD PORTFOLIO PROJECT -->
      @if (showAddProjectModal()) {
        <div class="modal-backdrop" (click)="showAddProjectModal.set(false)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3 class="modal-title">🎨 Add Showcase Project</h3>
              <button type="button" class="btn-close-modal" (click)="showAddProjectModal.set(false)">✕</button>
            </div>

            <div class="modal-body">
              <div class="form-group">
                <label>Project Title *</label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="newProject.title"
                  placeholder="e.g. AI Content Generator or Flutter Delivery App" />
              </div>

              <div class="form-group">
                <label>Category *</label>
                <select class="form-control" [(ngModel)]="newProject.category">
                  <option value="Web Development">Web Development</option>
                  <option value="Mobile Apps">Mobile Apps</option>
                  <option value="Design & UI/UX">Design & UI/UX</option>
                  <option value="AI & Machine Learning">AI & Machine Learning</option>
                  <option value="Data & Analytics">Data & Analytics</option>
                  <option value="Writing & Translation">Writing & Translation</option>
                </select>
              </div>

              <div class="form-group">
                <label>Project Description *</label>
                <textarea
                  class="form-control"
                  rows="3"
                  [(ngModel)]="newProject.description"
                  placeholder="Describe your role, stack used, and the problems you solved..."></textarea>
              </div>

              <div class="form-group">
                <label>Demo Link or GitHub URL</label>
                <input
                  type="url"
                  class="form-control"
                  [(ngModel)]="newProject.link"
                  placeholder="https://github.com/your-username/project" />
              </div>

              <div class="form-group">
                <label>Tags (comma separated)</label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="newProjectTagsRaw"
                  placeholder="Angular, TypeScript, Tailwind, Node.js" />
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-outline" (click)="showAddProjectModal.set(false)">Cancel</button>
              <button type="button" class="btn btn-primary" (click)="savePortfolioProject()">Save Project</button>
            </div>
          </div>
        </div>
      }

      <!-- MODAL: WITHDRAW PAYOUT -->
      @if (showWithdrawModal()) {
        <div class="modal-backdrop" (click)="showWithdrawModal.set(false)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3 class="modal-title">💳 Request Funds Withdrawal</h3>
              <button type="button" class="btn-close-modal" (click)="showWithdrawModal.set(false)">✕</button>
            </div>

            <div class="modal-body">
              <p class="modal-desc">
                Available balance: <strong>{{ availableBalance() }} TND</strong>
              </p>

              <div class="form-group">
                <label>Withdrawal Method</label>
                <select class="form-control" [(ngModel)]="withdrawForm.method">
                  <option value="Bank Transfer">Tunisian Bank Transfer (RIB)</option>
                  <option value="Flouci">Flouci App Wallet</option>
                  <option value="D17">Poste D17</option>
                  <option value="PayPal">PayPal (International)</option>
                </select>
              </div>

              <div class="form-group">
                <label>Amount (TND) *</label>
                <input
                  type="number"
                  class="form-control"
                  [(ngModel)]="withdrawForm.amount"
                  [max]="availableBalance()"
                  min="10" />
              </div>

              <div class="form-group">
                <label>Account Number / Phone / Wallet Identifier *</label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="withdrawForm.accountInfo"
                  placeholder="e.g. 08000... or +216 98 123 456" />
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-outline" (click)="showWithdrawModal.set(false)">Cancel</button>
              <button type="button" class="btn btn-primary" (click)="confirmWithdrawal()">Confirm Payout</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding: 24px 0 60px;
    }

    .freelancer-shell {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 16px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* Header */
    .dash-header {
      background: linear-gradient(135deg, rgba(0, 123, 255, 0.12), rgba(0, 0, 0, 0.8) 60%), #070a12;
      border: 1px solid rgba(0, 123, 255, 0.3);
      border-radius: 20px;
      padding: 28px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }

    .badge-role {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: #007BFF;
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.4);
      padding: 4px 10px;
      border-radius: 9999px;
      margin-bottom: 8px;
    }

    .header-title {
      font-size: 28px;
      font-weight: 800;
      color: #ffffff;
      margin: 0 0 6px;
      letter-spacing: -0.02em;
    }

    .header-sub {
      color: #94a3b8;
      font-size: 14px;
      margin: 0;
      max-width: 620px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.2;
      letter-spacing: -0.015em;
      cursor: pointer;
      text-decoration: none;
      position: relative;
      overflow: hidden;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                  box-shadow 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                  background 0.2s ease,
                  border-color 0.2s ease,
                  color 0.2s ease;
      border: 1px solid transparent;
      user-select: none;
    }
    .btn:active:not(:disabled) {
      transform: translateY(0.5px) scale(0.975);
    }
    .btn:disabled {
      opacity: 0.45;
      filter: saturate(0.35);
      cursor: not-allowed;
      box-shadow: none !important;
      transform: none !important;
    }

    .btn-sm {
      padding: 7px 14px;
      font-size: 12.5px;
      border-radius: 8px;
    }

    .btn-xs {
      padding: 5px 11px;
      font-size: 11.5px;
      border-radius: 7px;
    }

    .btn-primary {
      background: linear-gradient(180deg, #2b95ff 0%, #007BFF 55%, #005ecb 100%);
      border-color: rgba(110, 185, 255, 0.45);
      color: #ffffff;
      font-weight: 700;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.6),
                  0 4px 16px rgba(0, 123, 255, 0.4),
                  inset 0 1px 0 rgba(255, 255, 255, 0.34);
    }
    .btn-primary::after {
      content: '';
      position: absolute;
      top: 0;
      left: -130%;
      width: 55%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.24), transparent);
      transform: skewX(-22deg);
      transition: left 0.6s cubic-bezier(0.16, 1, 0.3, 1);
      pointer-events: none;
    }
    .btn-primary:hover:not(:disabled)::after {
      left: 165%;
    }
    .btn-primary:hover:not(:disabled) {
      background: linear-gradient(180deg, #42a3ff 0%, #0d82ff 55%, #0066d6 100%);
      border-color: rgba(145, 205, 255, 0.65);
      transform: translateY(-2px);
      box-shadow: 0 8px 26px rgba(0, 123, 255, 0.58),
                  0 0 20px rgba(0, 123, 255, 0.36),
                  inset 0 1px 0 rgba(255, 255, 255, 0.45);
    }

    .btn-outline {
      background: rgba(0, 123, 255, 0.05);
      border: 1px solid rgba(0, 123, 255, 0.4);
      color: #60a5fa;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(0, 123, 255, 0.1);
    }
    .btn-outline:hover:not(:disabled) {
      background: rgba(0, 123, 255, 0.16);
      border-color: #389bff;
      color: #ffffff;
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.28), 0 0 16px rgba(0, 123, 255, 0.22);
      transform: translateY(-1.5px);
    }

    .btn-danger-outline {
      background: rgba(255, 7, 58, 0.07);
      border: 1px solid rgba(255, 7, 58, 0.34);
      color: #ff5c7c;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }
    .btn-danger-outline:hover:not(:disabled) {
      background: linear-gradient(180deg, #ff335c 0%, #FF073A 100%);
      border-color: rgba(255, 130, 155, 0.6);
      color: #ffffff;
      box-shadow: 0 6px 20px rgba(255, 7, 58, 0.48);
      transform: translateY(-1.5px);
    }

    /* Alert Banner */
    .alert-banner {
      padding: 12px 18px;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 600;
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
    }
    .alert-banner.success {
      background: rgba(16, 185, 129, 0.12);
      border-color: rgba(16, 185, 129, 0.35);
      color: #34d399;
    }
    .alert-banner.error {
      background: rgba(255, 7, 58, 0.12);
      border-color: rgba(255, 7, 58, 0.35);
      color: #ff6b87;
    }
    .btn-close-alert {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
    }

    /* KPI Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .kpi-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                  border-color 0.25s ease,
                  box-shadow 0.25s ease;
    }
    .kpi-card:hover {
      border-color: rgba(0, 123, 255, 0.45);
      transform: translateY(-3px);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55), 0 0 20px rgba(0, 123, 255, 0.14);
    }

    .kpi-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .kpi-label {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .kpi-icon {
      font-size: 16px;
    }
    .kpi-value {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
    }
    .kpi-unit {
      font-size: 14px;
      font-weight: 600;
      color: #007BFF;
    }
    .kpi-sub {
      font-size: 11px;
      color: #64748b;
    }
    .kpi-sub.positive {
      color: #10b981;
      font-weight: 600;
    }
    .kpi-sub.info {
      color: #38bdf8;
      font-weight: 600;
    }

    /* Tabs Bar */
    .nav-tabs-bar {
      display: flex;
      gap: 8px;
      border-bottom: 1px solid #1a2233;
      padding-bottom: 8px;
      overflow-x: auto;
    }
    .tab-btn {
      background: transparent;
      border: 1px solid transparent;
      color: #94a3b8;
      padding: 10px 18px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    .tab-btn:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.04);
    }
    .tab-btn.active {
      color: #007BFF;
      background: rgba(0, 123, 255, 0.12);
      border-color: rgba(0, 123, 255, 0.35);
    }
    .tab-badge {
      background: #FF073A;
      color: #ffffff;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 9999px;
    }

    /* Content Panels */
    .content-panel {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
      animation: fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .grid-two-cols {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 20px;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .panel-title {
      font-size: 18px;
      font-weight: 800;
      color: #ffffff;
      margin: 0 0 4px;
    }
    .panel-subtitle {
      font-size: 13px;
      color: #94a3b8;
      margin: 0;
    }
    .pill-counter {
      font-size: 11px;
      font-weight: 800;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #34d399;
      padding: 4px 10px;
      border-radius: 9999px;
    }

    /* Contracts / Active Jobs */
    .contracts-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .contract-card {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 14px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .contract-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }
    .contract-title {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 6px;
    }
    .contract-price {
      font-size: 16px;
      font-weight: 800;
      color: #10b981;
      white-space: nowrap;
    }
    .contract-snippet {
      font-size: 12px;
      color: #94a3b8;
      margin: 0;
      line-height: 1.5;
    }
    .contract-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      border-top: 1px solid #161e2e;
      font-size: 12px;
      color: #64748b;
      flex-wrap: wrap;
      gap: 8px;
    }
    .contract-meta {
      display: flex;
      gap: 14px;
    }
    .contract-meta strong {
      color: #cbd5e1;
    }

    /* Badges */
    .badge-status {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 6px;
      text-transform: capitalize;
    }
    .badge-status.pending {
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #fbbf24;
    }
    .badge-status.accepted {
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: #34d399;
    }
    .badge-status.completed {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.3);
      color: #38bdf8;
    }
    .badge-status.rejected {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.3);
      color: #ff3b60;
    }

    /* Stats Box Grid */
    .stats-box-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat-mini-card {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 12px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .stat-mini-num {
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
    }
    .stat-mini-label {
      font-size: 11px;
      color: #94a3b8;
    }
    .progress-bar-bg {
      height: 4px;
      background: #1e283d;
      border-radius: 2px;
      overflow: hidden;
      margin-top: 6px;
    }
    .progress-bar-fill {
      height: 100%;
      background: #007BFF;
      border-radius: 2px;
    }

    /* Tips Card */
    .profile-tips-card {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 14px;
      padding: 16px;
    }
    .tips-title {
      font-size: 13px;
      font-weight: 700;
      color: #cbd5e1;
      margin: 0 0 10px;
    }
    .tips-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 12px;
      color: #94a3b8;
    }
    .tip-done {
      color: #10b981;
      font-weight: 600;
    }

    /* Tables */
    .table-responsive {
      overflow-x: auto;
    }
    .custom-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    .custom-table th {
      text-align: left;
      padding: 12px 14px;
      color: #64748b;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #1a2233;
    }
    .custom-table td {
      padding: 14px;
      border-bottom: 1px solid #121824;
      color: #cbd5e1;
      vertical-align: middle;
    }
    .job-title-cell {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .cell-primary {
      font-weight: 700;
      color: #ffffff;
    }
    .cell-sub {
      font-size: 11px;
      color: #64748b;
    }
    .price-tag {
      font-weight: 800;
      color: #10b981;
    }
    .action-buttons-cell {
      display: flex;
      justify-content: flex-end;
      gap: 6px;
    }

    /* Filter Pills */
    .filter-pills {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .filter-pill {
      background: #0d121f;
      border: 1px solid #1e283d;
      color: #94a3b8;
      font-size: 12px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .filter-pill:hover {
      color: #ffffff;
      border-color: #007BFF;
    }
    .filter-pill.active {
      background: rgba(0, 123, 255, 0.15);
      border-color: #007BFF;
      color: #389bff;
    }

    /* Finance Section */
    .finance-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .finance-card {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 16px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .finance-title {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
    }
    .finance-amount {
      font-size: 32px;
      font-weight: 900;
      color: #ffffff;
    }
    .finance-amount.highlight-green {
      color: #10b981;
    }
    .finance-amount.highlight-blue {
      color: #38bdf8;
    }
    .finance-desc {
      font-size: 11px;
      color: #64748b;
      margin: 0;
    }
    .section-subtitle {
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 14px;
    }

    /* Portfolio Grid */
    .portfolio-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }
    .portfolio-card {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 16px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: all 0.2s ease;
    }
    .portfolio-card:hover {
      border-color: rgba(0, 123, 255, 0.4);
      transform: translateY(-2px);
    }
    .portfolio-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .portfolio-category {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.05em;
      color: #007BFF;
      background: rgba(0, 123, 255, 0.12);
      padding: 3px 8px;
      border-radius: 6px;
      text-transform: uppercase;
    }
    .btn-delete-card {
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 13px;
    }
    .btn-delete-card:hover {
      color: #FF073A;
    }
    .portfolio-title {
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
    }
    .portfolio-desc {
      font-size: 12px;
      color: #94a3b8;
      margin: 0;
      line-height: 1.5;
    }
    .portfolio-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .tag-pill {
      font-size: 10px;
      color: #38bdf8;
      background: rgba(56, 189, 248, 0.1);
      padding: 2px 6px;
      border-radius: 4px;
    }
    .portfolio-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 10px;
      border-top: 1px solid #161e2e;
      font-size: 11px;
      color: #64748b;
    }
    .portfolio-link {
      color: #007BFF;
      font-weight: 700;
      text-decoration: none;
    }
    .portfolio-link:hover {
      text-decoration: underline;
    }

    /* Notifications List */
    .notifs-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .notif-item {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 12px;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 14px;
      transition: all 0.2s ease;
    }
    .notif-item.unread {
      background: #111827;
      border-color: rgba(0, 123, 255, 0.35);
    }
    .notif-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #334155;
      display: block;
    }
    .notif-dot.active {
      background: #007BFF;
      box-shadow: 0 0 8px #007BFF;
    }
    .notif-content-col {
      flex: 1;
    }
    .notif-text {
      font-size: 13px;
      color: #f1f5f9;
      margin: 0 0 4px;
    }
    .notif-date {
      font-size: 11px;
      color: #64748b;
    }
    .btn-read-check {
      background: transparent;
      border: 1px solid #1e283d;
      color: #94a3b8;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-read-check:hover {
      background: #1e283d;
      color: #ffffff;
    }

    /* Empty and Loading States */
    .empty-state {
      padding: 40px 20px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .empty-icon {
      font-size: 38px;
      margin-bottom: 4px;
    }
    .empty-state h3 {
      font-size: 16px;
      margin: 0;
      color: #ffffff;
    }
    .empty-state p {
      font-size: 13px;
      color: #94a3b8;
      margin: 0 0 6px;
      max-width: 400px;
    }

    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 40px;
      color: #94a3b8;
      font-size: 14px;
    }
    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(0, 123, 255, 0.2);
      border-top-color: #007BFF;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Modals */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(8px);
      z-index: 999;
      display: grid;
      place-items: center;
      padding: 16px;
      animation: fadeIn 0.2s ease both;
    }
    .modal-card {
      background: #080b12;
      border: 1px solid #1e283d;
      border-radius: 20px;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 123, 255, 0.12);
      overflow: hidden;
      animation: modalPopIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .modal-header {
      padding: 18px 24px;
      border-bottom: 1px solid #1a2233;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .modal-title {
      font-size: 16px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .btn-close-modal {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 16px;
      cursor: pointer;
    }
    .btn-close-modal:hover {
      color: #ffffff;
    }
    .modal-body {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .modal-desc {
      font-size: 13px;
      color: #94a3b8;
      margin: 0;
    }
    .modal-footer {
      padding: 16px 24px;
      border-top: 1px solid #1a2233;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      background: #05070c;
    }

    /* Forms */
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .form-group label {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
    }
    .form-control {
      background: #0d121f;
      border: 1px solid #1e283d;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 13px;
      color: #ffffff;
      outline: none;
      transition: all 0.2s ease;
    }
    .form-control:focus {
      border-color: #007BFF;
      box-shadow: 0 0 10px rgba(0, 123, 255, 0.25);
    }

    @media (max-width: 900px) {
      .dash-header {
        flex-direction: column;
        align-items: flex-start;
      }
      .grid-two-cols {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class FreelancerDashboard implements OnInit {
  private proposalService = inject(ProposalService);
  private socialService = inject(SocialService);
  private currentUser = inject(CurrentUser);

  activeTab = signal<'overview' | 'proposals' | 'earnings' | 'portfolio' | 'notifications'>('overview');
  proposalFilter = signal<'ALL' | 'Pending' | 'Accepted' | 'Completed'>('ALL');

  loadingProposals = signal(true);
  proposals = signal<Proposal[]>([]);
  notifications = signal<AppNotification[]>([]);

  alertMessage = signal('');
  alertType = signal<'success' | 'error'>('success');

  showAddProjectModal = signal(false);
  showWithdrawModal = signal(false);

  newProject: Partial<PortfolioItem> = {
    title: '',
    category: 'Web Development',
    description: '',
    link: ''
  };
  newProjectTagsRaw = '';

  withdrawForm = {
    method: 'Bank Transfer' as PayoutRecord['method'],
    amount: 50,
    accountInfo: ''
  };

  portfolioItems = signal<PortfolioItem[]>([
    {
      id: 'p1',
      title: 'E-Commerce Microservices Platform',
      category: 'Web Development',
      description: 'Built a responsive storefront with Angular 19, Express microservices, and Escrow payment simulator.',
      link: 'https://github.com/student/e-commerce',
      tags: ['Angular', 'TypeScript', 'Node.js', 'REST API'],
      date: 'Nov 2026'
    },
    {
      id: 'p2',
      title: 'Campus Food Delivery Mobile App',
      category: 'Mobile Apps',
      description: 'Flutter hybrid cross-platform application for university meal orders with real-time tracking.',
      link: 'https://github.com/student/campus-delivery',
      tags: ['Flutter', 'Dart', 'Firebase'],
      date: 'Oct 2026'
    },
    {
      id: 'p3',
      title: 'AI Resume Keyword Optimizer',
      category: 'AI & Machine Learning',
      description: 'Python NLP tool that scores and enhances student resumes based on ATS job listings.',
      link: 'https://github.com/student/resume-optimizer',
      tags: ['Python', 'NLP', 'FastAPI'],
      date: 'Sep 2026'
    }
  ]);

  payoutHistory = signal<PayoutRecord[]>([
    {
      id: 'pay-1',
      date: '2026-11-20',
      amount: 140,
      method: 'Bank Transfer',
      status: 'Completed',
      reference: 'TXN-TN-98432'
    },
    {
      id: 'pay-2',
      date: '2026-11-12',
      amount: 85,
      method: 'Flouci',
      status: 'Completed',
      reference: 'TXN-FL-33821'
    }
  ]);

  monthlyEarningsChart = [
    { month: 'Jun', amount: 90 },
    { month: 'Jul', amount: 140 },
    { month: 'Aug', amount: 120 },
    { month: 'Sep', amount: 195 },
    { month: 'Oct', amount: 210 },
    { month: 'Nov', amount: 270 }
  ];

  freelancerName = computed(() => {
    if (typeof localStorage !== 'undefined') {
      const n = localStorage.getItem('userName');
      if (n) return n;
      const em = localStorage.getItem('userEmail');
      if (em) return em.split('@')[0];
    }
    return this.currentUser.user?.label ?? 'Freelancer';
  });

  // Computed Proposal Lists
  pendingProposalsCount = computed(() =>
    this.proposals().filter(p => p.status === 'Pending').length
  );

  acceptedProposals = computed(() =>
    this.proposals().filter(p => p.status === 'Accepted')
  );

  completedProposals = computed(() =>
    this.proposals().filter(p => p.status === 'Completed')
  );

  totalProposalsCount = computed(() => this.proposals().length);

  activeContractsCount = computed(() => this.acceptedProposals().length);

  totalEarnings = computed(() => {
    const fromCompleted = this.completedProposals().reduce((sum, p) => sum + Number(p.price || 0), 0);
    return fromCompleted > 0 ? fromCompleted : 225; // fallback simulated student value if freshly seeded
  });

  inEscrowEarnings = computed(() => {
    return this.acceptedProposals().reduce((sum, p) => sum + Number(p.price || 0), 0);
  });

  availableBalance = computed(() => {
    return Math.max(0, this.totalEarnings() - 225 + 65); // available unwithdrawn balance
  });

  winRate = computed(() => {
    const total = this.totalProposalsCount();
    if (!total) return 67;
    const wins = this.acceptedProposals().length + this.completedProposals().length;
    return Math.round((wins / total) * 100);
  });

  unreadNotifsCount = computed(() =>
    this.notifications().filter(n => !n.isRead).length
  );

  filteredProposals = computed(() => {
    const filter = this.proposalFilter();
    if (filter === 'ALL') return this.proposals();
    return this.proposals().filter(p => p.status === filter);
  });

  ngOnInit() {
    this.loadProposals();
    this.loadNotifications();
    this.loadSavedPortfolio();
  }

  loadProposals() {
    this.loadingProposals.set(true);
    this.proposalService.listMine().subscribe({
      next: (data) => {
        this.proposals.set(data || []);
        this.loadingProposals.set(false);
      },
      error: () => {
        this.loadingProposals.set(false);
      }
    });
  }

  loadNotifications() {
    this.socialService.notifications().subscribe({
      next: (res) => {
        this.notifications.set(res.items || []);
      },
      error: () => {}
    });
  }

  loadSavedPortfolio() {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('freelancer_portfolio');
      if (saved) {
        try {
          this.portfolioItems.set(JSON.parse(saved));
        } catch {}
      }
    }
  }

  savePortfolioToStorage() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('freelancer_portfolio', JSON.stringify(this.portfolioItems()));
    }
  }

  withdrawProposal(id: number) {
    if (!confirm('Are you sure you want to withdraw this proposal?')) return;
    this.proposalService.withdraw(id).subscribe({
      next: () => {
        this.proposals.update(list => list.filter(p => p.id !== id));
        this.showAlert('Proposal successfully withdrawn.', 'success');
      },
      error: () => {
        this.showAlert('Failed to withdraw proposal. Please try again.', 'error');
      }
    });
  }

  openAddProjectModal() {
    this.newProject = {
      title: '',
      category: 'Web Development',
      description: '',
      link: ''
    };
    this.newProjectTagsRaw = '';
    this.showAddProjectModal.set(true);
  }

  savePortfolioProject() {
    if (!this.newProject.title || !this.newProject.description) {
      alert('Please fill in the project title and description.');
      return;
    }

    const tags = this.newProjectTagsRaw
      ? this.newProjectTagsRaw.split(',').map(t => t.trim()).filter(Boolean)
      : ['Student Project'];

    const newItem: PortfolioItem = {
      id: 'p-' + Date.now(),
      title: this.newProject.title!,
      category: this.newProject.category || 'Web Development',
      description: this.newProject.description!,
      link: this.newProject.link || '',
      tags,
      date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    };

    this.portfolioItems.update(list => [newItem, ...list]);
    this.savePortfolioToStorage();
    this.showAddProjectModal.set(false);
    this.showAlert('New portfolio showcase item added!', 'success');
  }

  deletePortfolioItem(id: string) {
    if (!confirm('Remove this project from your portfolio?')) return;
    this.portfolioItems.update(list => list.filter(item => item.id !== id));
    this.savePortfolioToStorage();
    this.showAlert('Portfolio project removed.', 'success');
  }

  confirmWithdrawal() {
    if (!this.withdrawForm.accountInfo) {
      alert('Please enter your account / phone details.');
      return;
    }
    const newRecord: PayoutRecord = {
      id: 'pay-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount: this.withdrawForm.amount,
      method: this.withdrawForm.method,
      status: 'Processing',
      reference: 'TXN-' + Math.floor(10000 + Math.random() * 90000)
    };

    this.payoutHistory.update(list => [newRecord, ...list]);
    this.showWithdrawModal.set(false);
    this.showAlert(`Payout request of ${this.withdrawForm.amount} TND via ${this.withdrawForm.method} submitted successfully!`, 'success');
  }

  markNotificationRead(id: number) {
    this.socialService.markRead(id).subscribe({
      next: () => {
        this.notifications.update(list =>
          list.map(n => n.id === id ? { ...n, isRead: true } : n)
        );
      }
    });
  }

  markAllNotificationsRead() {
    this.socialService.markAllRead().subscribe({
      next: () => {
        this.notifications.update(list => list.map(n => ({ ...n, isRead: true })));
        this.showAlert('All notifications marked as read.', 'success');
      }
    });
  }

  private showAlert(msg: string, type: 'success' | 'error') {
    this.alertMessage.set(msg);
    this.alertType.set(type);
    setTimeout(() => {
      this.alertMessage.set('');
    }, 4500);
  }

  exportPayoutsCsv() {
    const rows = [
      ['Date', 'Reference', 'Method', 'Amount (TND)', 'Status'],
      ...this.payoutHistory().map(p => [p.date, p.reference, p.method, String(p.amount), p.status])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `freelancer-payouts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.showAlert('Payout history exported to CSV.', 'success');
  }
}
