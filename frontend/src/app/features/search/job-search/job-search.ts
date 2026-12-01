import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SearchService } from '../search.service';
import { JobSort, SearchResult } from '../search.model';
import { CurrentUser } from '../../../core/services/current-user';
import { BookmarkService } from '../../../core/services/bookmark.service';
import { Student, StudentService } from '../../../core/services/student.service';

@Component({
  selector: 'app-job-search',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="search-header">
      <div>
        <h2>{{ searchMode() === 'jobs' ? '🔍 Search & Discover Gigs' : '🌟 Find Student Talent' }}</h2>
        <p class="search-sub">
          {{ searchMode() === 'jobs'
              ? 'Use full-text indexing, skill facets, and smart matching to find the right student job.'
              : 'Browse verified university freelancers by skill, view public portfolios, and save top talent.' }}
        </p>
      </div>

      <div class="header-controls">
        <div class="mode-switch">
          <button
            type="button"
            class="mode-btn"
            [class.active]="searchMode() === 'jobs'"
            (click)="setMode('jobs')">
            💼 Micro-Jobs
          </button>
          <button
            type="button"
            class="mode-btn"
            [class.active]="searchMode() === 'talent'"
            (click)="setMode('talent')">
            ⚡ Freelancers
          </button>
        </div>

        @if (searchMode() === 'jobs') {
          <div class="sort-wrap">
            <label for="sort-select">Sort by:</label>
            <select id="sort-select" class="select-sort" (change)="setSort($any($event.target).value)">
              <option value="relevance" [selected]="sort() === 'relevance'">⚡ Best Match</option>
              <option value="newest" [selected]="sort() === 'newest'">🕒 Newest</option>
              <option value="highest_paying" [selected]="sort() === 'highest_paying'">💰 Highest Paying</option>
              <option value="urgent" [selected]="sort() === 'urgent'">🔥 Most Urgent</option>
            </select>
          </div>
        }
      </div>
    </div>

    <div class="search-bar-wrap">
      <div class="search-input-box">
        <span class="search-icon">🔎</span>
        <input
          class="search-field"
          type="search"
          placeholder="Search by keywords (e.g. Logo, Math, Python, Angular, Video)..."
          [value]="q()"
          (input)="onQuery($any($event.target).value)"
        />
        @if (q()) {
          <button class="clear-btn" (click)="onQuery('')">✕</button>
        }
      </div>
    </div>

    <div class="search-layout">
      <!-- Faceted Filters Sidebar -->
      <aside class="filters-sidebar">
        <div class="sidebar-header">
          <h3>Filters</h3>
          <button class="btn-clear-link" (click)="clearFilters()">Reset all</button>
        </div>

        <!-- Urgent & Saved filters -->
        @if (searchMode() === 'jobs') {
          <div class="filter-group">
            <label class="custom-check urgent-check">
              <input type="checkbox" [checked]="urgentOnly()" (change)="toggleUrgent()" />
              <span class="check-box"></span>
              <span class="check-label">🔥 Urgent only (≤ 3 days)</span>
            </label>
            <label class="custom-check" style="margin-top: 8px;">
              <input type="checkbox" [checked]="savedOnly()" (change)="savedOnly.set(!savedOnly())" />
              <span class="check-box"></span>
              <span class="check-label">★ Saved jobs only ({{ bookmarkService.savedJobIds().length }})</span>
            </label>
          </div>
        } @else {
          <div class="filter-group">
            <label class="custom-check">
              <input type="checkbox" [checked]="savedOnly()" (change)="savedOnly.set(!savedOnly())" />
              <span class="check-box"></span>
              <span class="check-label">★ Saved talent only ({{ bookmarkService.savedFreelancerIds().length }})</span>
            </label>
          </div>
        }

        <!-- Budget filter -->
        <div class="filter-group">
          <h4>Budget Range (TND)</h4>
          <div class="budget-inputs">
            <input type="number" min="0" placeholder="Min" [value]="minBudget() ?? ''"
                   (change)="setMin($any($event.target).value)" />
            <span class="dash">—</span>
            <input type="number" min="0" placeholder="Max" [value]="maxBudget() ?? ''"
                   (change)="setMax($any($event.target).value)" />
          </div>
        </div>

        <!-- Skill Facets -->
        <div class="filter-group">
          <h4>Skills Required</h4>
          @if (facets().length === 0) {
            <p class="no-facets">No skill tags found</p>
          }
          <div class="facets-list">
            @for (f of facets(); track f.name) {
              <label class="custom-check">
                <input type="checkbox" [checked]="selectedSkills().includes(f.name)" (change)="toggleSkill(f.name)" />
                <span class="check-box"></span>
                <span class="check-name">{{ f.name }}</span>
                <span class="facet-count">{{ f.count }}</span>
              </label>
            }
          </div>
        </div>
      </aside>

      <!-- Results List -->
      <section class="results-area">
        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }

        @if (searchMode() === 'jobs') {
          <div class="results-meta">
            <span class="results-count"><b>{{ displayedJobs().length }}</b> gig(s) found</span>
            @if (loading()) {
              <span class="searching-badge">Searching...</span>
            }
          </div>

          <div class="results-list">
            @for (j of displayedJobs(); track j.id) {
              <article class="job-search-card">
                <header class="card-head">
                  <div class="title-with-rec">
                    <h3 class="job-title">{{ j.title }}</h3>
                    @if (isRecommended(j.skills)) {
                      <span class="chip-recommended">✨ Recommended for your skills</span>
                    }
                  </div>
                  <div class="head-right-actions">
                    <button
                      type="button"
                      class="btn-bookmark"
                      [class.saved]="bookmarkService.isJobSaved(j.id)"
                      (click)="bookmarkService.toggleJob(j.id)"
                      [title]="bookmarkService.isJobSaved(j.id) ? 'Remove from saved' : 'Save job'">
                      {{ bookmarkService.isJobSaved(j.id) ? '★ Saved' : '☆ Save' }}
                    </button>
                    <span class="budget-badge">{{ j.budget }} <small>TND</small></span>
                  </div>
                </header>

                <p class="job-description">{{ j.description }}</p>

                <div class="tags-cluster">
                  <span class="skill-label">🎯 Skills:</span>
                  @for (s of j.skills; track s) {
                    <span class="chip-skill">{{ s }}</span>
                  }
                  @if (j.isUrgent) {
                    <span class="chip-urgent">🔥 Urgent</span>
                  }
                </div>

                <footer class="card-bottom">
                  <span class="deadline-text">
                    @if (j.deadline) {
                      📅 Deadline: {{ j.deadline | date: 'mediumDate' }}
                    } @else {
                      No deadline specified
                    }
                  </span>

                  @if (!currentUser.isClient && !currentUser.isOwner(j.postedBy)) {
                    <a class="btn-send-pitch" [routerLink]="['/proposals/new', j.id]">
                      ⚡ Send Proposal →
                    </a>
                  } @else if (currentUser.isOwner(j.postedBy)) {
                    <a class="btn-manage-link" [routerLink]="['/proposals/job', j.id]">
                      View Bids (My Job) →
                    </a>
                  }
                </footer>
              </article>
            }

            @if (!loading() && displayedJobs().length === 0) {
              <div class="empty-results">
                <span class="empty-emoji">🔍</span>
                <h3>No matching jobs found</h3>
                <p>Try clearing filters or searching for different keywords.</p>
                <button class="btn-reset" (click)="clearFilters()">Clear All Filters</button>
              </div>
            }
          </div>
        } @else {
          <div class="results-meta">
            <span class="results-count"><b>{{ filteredTalents().length }}</b> verified student(s) available</span>
          </div>

          <div class="results-list">
            @for (t of filteredTalents(); track t.id) {
              <article class="job-search-card">
                <header class="card-head">
                  <div class="talent-head-left">
                    <div class="talent-avatar">{{ t.name.charAt(0).toUpperCase() }}</div>
                    <div>
                      <h3 class="job-title">{{ t.name }}</h3>
                      <span class="talent-sub">★ 5.0 • Verified Campus Freelancer</span>
                    </div>
                  </div>
                  <div class="head-right-actions">
                    <button
                      type="button"
                      class="btn-bookmark"
                      [class.saved]="bookmarkService.isFreelancerSaved(t.id)"
                      (click)="bookmarkService.toggleFreelancer(t.id)">
                      {{ bookmarkService.isFreelancerSaved(t.id) ? '★ Saved' : '☆ Save Talent' }}
                    </button>
                  </div>
                </header>

                <div class="tags-cluster" style="margin-top: 10px;">
                  <span class="skill-label">🛠️ Skills:</span>
                  @for (sk of t.skills; track sk) {
                    <span class="chip-skill">{{ sk }}</span>
                  }
                </div>

                <footer class="card-bottom">
                  <span class="deadline-text">✉️ {{ t.email }}</span>
                  <div class="talent-actions">
                    <a class="btn-manage-link" [routerLink]="['/profile', t.id]">
                      View Public Profile ↗
                    </a>
                    @if (currentUser.isClient) {
                      <a class="btn-send-pitch" routerLink="/jobs/new">
                        ⚡ Invite / Post Job →
                      </a>
                    }
                  </div>
                </footer>
              </article>
            }
          </div>
        }

        @if ((result()?.pages ?? 1) > 1) {
          <div class="pagination">
            <button class="btn-page" [disabled]="page() <= 1" (click)="goTo(page() - 1)">← Prev</button>
            <span class="page-indicator">Page {{ page() }} of {{ result()?.pages }}</span>
            <button class="btn-page" [disabled]="page() >= (result()?.pages ?? 1)" (click)="goTo(page() + 1)">Next →</button>
          </div>
        }
      </section>
    </div>
  `,
  styles: `
    .search-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .search-header h2 {
      margin: 0 0 4px;
      font-size: 28px;
    }

    .search-sub {
      margin: 0;
      color: #94a3b8;
      font-size: 14px;
    }

    .sort-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #0d1017;
      border: 1px solid #1e2433;
      padding: 6px 14px;
      border-radius: 12px;
    }

    .sort-wrap label {
      margin: 0;
      font-size: 12px;
      color: #64748b;
      font-weight: 700;
      text-transform: uppercase;
    }

    .select-sort {
      background: transparent;
      border: none;
      color: #007BFF;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      outline: none;
      padding: 2px;
    }

    .select-sort option {
      background: #0d1017;
      color: #ffffff;
    }

    .search-bar-wrap {
      margin-bottom: 28px;
    }

    .search-input-box {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      font-size: 18px;
      color: #64748b;
      pointer-events: none;
    }

    .search-field {
      width: 100%;
      padding: 16px 44px 16px 48px;
      font-size: 15px;
      background: #0d1017;
      border: 1px solid #222838;
      border-radius: 14px;
      color: #ffffff;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
      transition: all 0.2s ease;
    }

    .search-field:focus {
      outline: none;
      border-color: #007BFF;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.2), 0 0 20px rgba(0, 123, 255, 0.25);
      background: #111520;
    }

    .clear-btn {
      position: absolute;
      right: 14px;
      background: none;
      border: none;
      color: #94a3b8;
      font-size: 14px;
      cursor: pointer;
      padding: 4px;
      box-shadow: none;
    }

    .search-layout {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 28px;
      align-items: flex-start;
    }

    @media (max-width: 860px) {
      .search-layout {
        grid-template-columns: 1fr;
      }
    }

    /* Sidebar */
    .filters-sidebar {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
      padding: 24px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }

    .sidebar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 14px;
      border-bottom: 1px solid #1e2433;
    }

    .sidebar-header h3 {
      margin: 0;
      font-size: 16px;
    }

    .btn-clear-link {
      background: none;
      border: none;
      color: #007BFF;
      font-size: 12px;
      font-weight: 600;
      padding: 0;
      cursor: pointer;
      box-shadow: none;
    }

    .btn-clear-link:hover {
      text-decoration: underline;
      background: none;
      box-shadow: none;
      transform: none;
    }

    .filter-group {
      margin-bottom: 24px;
    }

    .filter-group h4 {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
      margin: 0 0 12px;
    }

    .custom-check {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: #cbd5e1;
      cursor: pointer;
      margin-bottom: 10px;
      user-select: none;
    }

    .custom-check input {
      display: none;
    }

    .check-box {
      width: 18px;
      height: 18px;
      border-radius: 5px;
      border: 1px solid #2b3347;
      background: #07090e;
      display: grid;
      place-items: center;
      flex: none;
      transition: all 0.15s ease;
    }

    .custom-check input:checked + .check-box {
      background: #007BFF;
      border-color: #007BFF;
      box-shadow: 0 0 10px rgba(0, 123, 255, 0.5);
    }

    .custom-check input:checked + .check-box::after {
      content: '✓';
      color: #ffffff;
      font-size: 12px;
      font-weight: 800;
    }

    .urgent-check .check-label {
      color: #ff3b60;
      font-weight: 700;
    }

    .urgent-check input:checked + .check-box {
      background: #FF073A;
      border-color: #FF073A;
      box-shadow: 0 0 10px rgba(255, 7, 58, 0.5);
    }

    .facets-list {
      max-height: 240px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .check-name {
      flex: 1;
    }

    .facet-count {
      color: #64748b;
      font-size: 11px;
      background: rgba(255, 255, 255, 0.06);
      padding: 1px 6px;
      border-radius: 9999px;
    }

    .budget-inputs {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .budget-inputs input {
      width: 100%;
      padding: 8px 10px;
      font-size: 13px;
      border-radius: 8px;
    }

    .dash {
      color: #64748b;
    }

    .no-facets {
      color: #64748b;
      font-size: 12px;
      margin: 0;
    }

    /* Results */
    .results-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .results-count {
      font-size: 14px;
      color: #94a3b8;
    }

    .results-count b {
      color: #ffffff;
    }

    .searching-badge {
      font-size: 11px;
      font-weight: 700;
      color: #389bff;
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.3);
      padding: 2px 8px;
      border-radius: 9999px;
    }

    .results-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .job-search-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 16px;
      padding: 22px;
      transition: all 0.2s ease;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
    }

    .job-search-card:hover {
      border-color: #2b354d;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 123, 255, 0.12);
      transform: translateY(-2px);
    }

    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 10px;
    }

    .job-title {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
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

    .job-description {
      color: #94a3b8;
      font-size: 14px;
      line-height: 1.5;
      margin: 0 0 16px;
    }

    .tags-cluster {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 16px;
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

    .chip-urgent {
      background: rgba(255, 7, 58, 0.15);
      border: 1px solid rgba(255, 7, 58, 0.4);
      color: #ff3b60;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
    }

    .card-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 14px;
      border-top: 1px solid #161b26;
      flex-wrap: wrap;
      gap: 10px;
    }

    .deadline-text {
      color: #64748b;
      font-size: 12px;
    }

    .btn-send-pitch {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      padding: 7px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn-send-pitch:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      box-shadow: 0 6px 20px rgba(0, 123, 255, 0.55);
      transform: translateY(-1.5px);
      color: #ffffff;
    }

    .btn-manage-link {
      background: #0b0f18;
      border: 1px solid #1e283d;
      color: #cbd5e1;
      padding: 7px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn-manage-link:hover {
      background: #121927;
      border-color: rgba(0, 123, 255, 0.5);
      color: #389bff;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5), 0 0 14px rgba(0, 123, 255, 0.25);
      transform: translateY(-1.5px);
    }

    .empty-results {
      text-align: center;
      padding: 60px 20px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
    }

    .empty-emoji {
      font-size: 36px;
      display: block;
      margin-bottom: 12px;
    }

    .btn-reset {
      margin-top: 16px;
      background: #007BFF;
      color: #ffffff;
      padding: 8px 18px;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      margin-top: 28px;
    }

    .btn-page {
      background: #0d1017;
      border: 1px solid #1e2433;
      color: #ffffff;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 13px;
      cursor: pointer;
      box-shadow: none;
    }

    .btn-page:hover:not(:disabled) {
      border-color: #007BFF;
      color: #389bff;
      background: rgba(0, 123, 255, 0.1);
      box-shadow: none;
      transform: none;
    }

    .page-indicator {
      font-size: 13px;
      color: #94a3b8;
    }

    .alert-error {
      padding: 14px 18px;
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      border-radius: 12px;
      color: #ff3b60;
      margin-bottom: 20px;
    }

    .header-controls {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }
    .mode-switch {
      display: inline-flex;
      background: #080b12;
      border: 1px solid #1e283d;
      border-radius: 9999px;
      padding: 4px;
      gap: 4px;
    }
    .mode-btn {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      color: #94a3b8;
      font-size: 12.5px;
      font-weight: 700;
      padding: 6px 14px;
      border-radius: 9999px;
      cursor: pointer;
    }
    .mode-btn::after { display: none; }
    .mode-btn:hover { color: #ffffff; transform: none !important; }
    .mode-btn.active {
      background: linear-gradient(180deg, #2b95ff 0%, #007BFF 100%) !important;
      color: #ffffff !important;
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.35) !important;
    }

    .title-with-rec {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .chip-recommended {
      display: inline-block;
      align-self: flex-start;
      font-size: 10.5px;
      font-weight: 700;
      color: #34d399;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.3);
      padding: 2px 8px;
      border-radius: 9999px;
    }
    .head-right-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .btn-bookmark {
      background: #0b0f18 !important;
      border: 1px solid #1e283d !important;
      color: #94a3b8 !important;
      padding: 5px 11px !important;
      font-size: 11.5px !important;
      border-radius: 8px !important;
      box-shadow: none !important;
    }
    .btn-bookmark::after { display: none; }
    .btn-bookmark:hover {
      border-color: #fbbf24 !important;
      color: #fbbf24 !important;
      transform: translateY(-1px) !important;
    }
    .btn-bookmark.saved {
      background: rgba(251, 191, 36, 0.14) !important;
      border-color: rgba(251, 191, 36, 0.45) !important;
      color: #fbbf24 !important;
    }

    .talent-head-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .talent-avatar {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: linear-gradient(135deg, #007BFF, #0056b3);
      color: #ffffff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 16px;
    }
    .talent-sub {
      font-size: 12px;
      color: #38bdf8;
      font-weight: 600;
    }
    .talent-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  `,
})
export class JobSearch implements OnInit {
  private service = inject(SearchService);
  private studentService = inject(StudentService);
  currentUser = inject(CurrentUser);
  bookmarkService = inject(BookmarkService);

  searchMode = signal<'jobs' | 'talent'>('jobs');
  savedOnly = signal(false);
  talents = signal<Student[]>([]);
  mySkills = signal<string[]>(['Angular', 'TypeScript', 'Node.js', 'MySQL', 'Python']);

  q = signal('');
  sort = signal<JobSort>('relevance');
  selectedSkills = signal<string[]>([]);
  minBudget = signal<number | null>(null);
  maxBudget = signal<number | null>(null);
  urgentOnly = signal(false);
  page = signal(1);

  result = signal<SearchResult | null>(null);
  loading = signal(false);
  error = signal('');

  jobs = computed(() => this.result()?.jobs ?? []);
  displayedJobs = computed(() => {
    const list = this.jobs();
    if (!this.savedOnly()) return list;
    return list.filter(j => this.bookmarkService.isJobSaved(j.id));
  });
  filteredTalents = computed(() => {
    let list = this.talents();
    const query = this.q().trim().toLowerCase();
    if (query) {
      list = list.filter(t =>
        t.name.toLowerCase().includes(query) ||
        (t.skills || []).some(s => s.toLowerCase().includes(query))
      );
    }
    const sel = this.selectedSkills();
    if (sel.length > 0) {
      list = list.filter(t => sel.every(sk => (t.skills || []).includes(sk)));
    }
    if (this.savedOnly()) {
      list = list.filter(t => this.bookmarkService.isFreelancerSaved(t.id));
    }
    return list;
  });
  facets = computed(() => this.result()?.facets ?? []);

  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    if (this.currentUser.isClient) {
      this.searchMode.set('talent');
    }
    this.load();
    this.loadTalents();
  }

  setMode(mode: 'jobs' | 'talent') {
    this.searchMode.set(mode);
    this.savedOnly.set(false);
  }

  isRecommended(jobSkills: string[]): boolean {
    if (this.currentUser.isClient || !jobSkills || jobSkills.length === 0) return false;
    const mine = this.mySkills().map(s => s.toLowerCase());
    return jobSkills.some(s => mine.includes(s.toLowerCase()));
  }

  private loadTalents() {
    this.studentService.getStudents().subscribe({
      next: (all) => {
        const freelancers = (all || []).filter(u => u.role !== 'client' && u.role !== 'admin');
        if (freelancers.length > 0) {
          this.talents.set(freelancers);
        } else {
          this.seedFallbackTalents();
        }
      },
      error: () => this.seedFallbackTalents()
    });
  }

  private seedFallbackTalents() {
    this.talents.set([
      {
        id: 2,
        name: 'Ahmed Ben Ali',
        email: 'ahmed.dev@university.tn',
        skills: ['Angular', 'TypeScript', 'Node.js', 'MySQL'],
        portfolio: 'https://github.com',
        role: 'freelancer',
        createdAt: new Date().toISOString()
      },
      {
        id: 3,
        name: 'Sarra Mansouri',
        email: 'sarra.ui@university.tn',
        skills: ['Figma', 'UI/UX Design', 'CSS', 'React'],
        portfolio: 'https://github.com',
        role: 'freelancer',
        createdAt: new Date().toISOString()
      }
    ]);
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.service
      .search({
        q: this.q(),
        skills: this.selectedSkills(),
        minBudget: this.minBudget(),
        maxBudget: this.maxBudget(),
        urgent: this.urgentOnly(),
        sort: this.sort(),
        page: this.page(),
      })
      .subscribe({
        next: (r) => {
          this.result.set(r);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err.error?.message ?? 'Failed to load jobs');
        },
      });
  }

  private refresh() {
    this.page.set(1);
    this.load();
  }

  onQuery(value: string) {
    this.q.set(value);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.refresh(), 300);
  }

  setSort(value: JobSort) {
    this.sort.set(value);
    this.refresh();
  }

  toggleSkill(name: string) {
    this.selectedSkills.update((list) =>
      list.includes(name) ? list.filter((s) => s !== name) : [...list, name]
    );
    this.refresh();
  }

  toggleUrgent() {
    this.urgentOnly.update((v) => !v);
    this.refresh();
  }

  setMin(value: string) {
    this.minBudget.set(value === '' ? null : Number(value));
    this.refresh();
  }

  setMax(value: string) {
    this.maxBudget.set(value === '' ? null : Number(value));
    this.refresh();
  }

  clearFilters() {
    this.q.set('');
    this.selectedSkills.set([]);
    this.minBudget.set(null);
    this.maxBudget.set(null);
    this.urgentOnly.set(false);
    this.sort.set('relevance');
    this.refresh();
  }

  goTo(page: number) {
    this.page.set(page);
    this.load();
  }
}
