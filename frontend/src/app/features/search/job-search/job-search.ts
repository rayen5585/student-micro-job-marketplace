import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SearchService } from '../search.service';
import { JobSort, SearchResult } from '../search.model';
import { CurrentUser } from '../../../core/current-user';

@Component({
  selector: 'app-job-search',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="search-header">
      <div>
        <h2>🔍 Search & Discover Gigs</h2>
        <p class="search-sub">Use full-text indexing, skill facets, and smart sorting to find the right student job.</p>
      </div>

      <div class="sort-wrap">
        <label for="sort-select">Sort by:</label>
        <select id="sort-select" class="select-sort" (change)="setSort($any($event.target).value)">
          <option value="relevance" [selected]="sort() === 'relevance'">⚡ Best Match</option>
          <option value="newest" [selected]="sort() === 'newest'">🕒 Newest</option>
          <option value="highest_paying" [selected]="sort() === 'highest_paying'">💰 Highest Paying</option>
          <option value="urgent" [selected]="sort() === 'urgent'">🔥 Most Urgent</option>
        </select>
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

        <!-- Urgent filter -->
        <div class="filter-group">
          <label class="custom-check urgent-check">
            <input type="checkbox" [checked]="urgentOnly()" (change)="toggleUrgent()" />
            <span class="check-box"></span>
            <span class="check-label">🔥 Urgent only (≤ 3 days)</span>
          </label>
        </div>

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

        <div class="results-meta">
          <span class="results-count"><b>{{ result()?.total ?? 0 }}</b> gig(s) found</span>
          @if (loading()) {
            <span class="searching-badge">Searching...</span>
          }
        </div>

        <div class="results-list">
          @for (j of jobs(); track j.id) {
            <article class="job-search-card">
              <header class="card-head">
                <h3 class="job-title">{{ j.title }}</h3>
                <span class="budget-badge">{{ j.budget }} <small>TND</small></span>
              </header>

              <p class="job-description">{{ j.description }}</p>

              <div class="tags-cluster">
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

          @if (!loading() && jobs().length === 0) {
            <div class="empty-results">
              <span class="empty-emoji">🔍</span>
              <h3>No matching jobs found</h3>
              <p>Try clearing filters or searching for different keywords.</p>
              <button class="btn-reset" (click)="clearFilters()">Clear All Filters</button>
            </div>
          }
        </div>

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
      background: #007BFF;
      color: #ffffff;
      padding: 7px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.3);
      transition: all 0.15s ease;
    }

    .btn-send-pitch:hover {
      background: #0062cc;
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.55);
      color: #ffffff;
    }

    .btn-manage-link {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      padding: 7px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .btn-manage-link:hover {
      background: #007BFF;
      color: #ffffff;
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.55);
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
  `,
})
export class JobSearch implements OnInit {
  private service = inject(SearchService);
  currentUser = inject(CurrentUser);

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
  facets = computed(() => this.result()?.facets ?? []);

  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    this.load();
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
