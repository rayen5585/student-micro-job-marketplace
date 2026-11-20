import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-badge">
        <span class="badge-dot"></span>
        <span>CAMPUS MICRO-JOB MARKETPLACE</span>
      </div>
      <h1>Work & Hire Smarter <br><span class="text-gradient">Within Your University</span></h1>
      <p class="hero-desc">
        Post small micro-tasks, submit tailored pitches, and connect client students with talented freelancers.
      </p>
      <div class="hero-actions">
        <a class="btn-primary-glow" routerLink="/jobs/new">
          <span>+ Post a New Job</span>
        </a>
        <a class="btn-ghost-glow" routerLink="/search">
          <span>🔍 Browse Active Gigs</span>
        </a>
      </div>

      <!-- Quick Metrics Strip -->
      <div class="hero-stats">
        <div class="stat-item">
          <span class="stat-val blue">100%</span>
          <span class="stat-lbl">Student Verified</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-val neon">0%</span>
          <span class="stat-lbl">Platform Commission</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-val blue">Instant</span>
          <span class="stat-lbl">Bid Comparison</span>
        </div>
      </div>
    </section>

    <!-- Main Features Grid -->
    <div class="features-grid">
      <!-- Proposals & Bidding Feature -->
      <article class="feature-card">
        <div class="card-tag blue-tag">STUDENT 3</div>
        <div class="card-icon-wrap blue">📬</div>
        <h2>Proposals & Pitches</h2>
        <p class="card-sub">Real-time proposal management, status workflows, and bid negotiation.</p>

        <div class="spec-list">
          <div class="spec-item">
            <span class="spec-check">✓</span>
            <span>Lifecycle: <b>Pending → Accepted → Completed</b></span>
          </div>
          <div class="spec-item">
            <span class="spec-check">✓</span>
            <span>Automatic rejection of competing bids upon acceptance</span>
          </div>
          <div class="spec-item">
            <span class="spec-check">✓</span>
            <span>Direct in-app messaging and completed gig ratings</span>
          </div>
        </div>

        <div class="card-actions">
          <a class="btn-card blue" routerLink="/proposals/mine">View My Proposals →</a>
        </div>

        <div class="quick-jump">
          <label>
            <span>Quick Pitch by Job ID:</span>
            <div class="input-row">
              <input type="number" min="1" [value]="jobId()" (input)="jobId.set($any($event.target).value)" />
              <a class="btn-outline-sm" [routerLink]="['/proposals/new', jobId()]">Send Pitch</a>
              <a class="btn-outline-sm" [routerLink]="['/proposals/job', jobId()]">View Bids</a>
            </div>
          </label>
        </div>
      </article>

      <!-- Search & Text Indexing Feature -->
      <article class="feature-card">
        <div class="card-tag neon-tag">STUDENT 4</div>
        <div class="card-icon-wrap neon">⚡</div>
        <h2>Smart Search & Sorting</h2>
        <p class="card-sub">Text-indexed job discovery with faceted filtering and ranking algorithms.</p>

        <div class="spec-list">
          <div class="spec-item">
            <span class="spec-check neon">✓</span>
            <span>MySQL FULLTEXT text indexing across job descriptions</span>
          </div>
          <div class="spec-item">
            <span class="spec-check neon">✓</span>
            <span>Smart bid sorting: <b>Best Value, Lowest Price, Fastest Delivery</b></span>
          </div>
          <div class="spec-item">
            <span class="spec-check neon">✓</span>
            <span>Faceted tag navigation by skill (Design, Code, Tutor)</span>
          </div>
        </div>

        <div class="card-actions">
          <a class="btn-card neon" routerLink="/search">Explore Search Engine →</a>
        </div>
      </article>
    </div>

    <!-- Workflow Strip -->
    <section class="flow-card">
      <div class="flow-header">
        <h3>How a Micro-Job Works</h3>
        <p>Simple, transparent four-step workflow from idea to payment.</p>
      </div>

      <div class="steps-flow">
        <div class="step-box">
          <div class="step-num blue">1</div>
          <strong>Post Task</strong>
          <span>Client posts budget & deadline</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="step-box">
          <div class="step-num neon">2</div>
          <strong>Submit Pitch</strong>
          <span class="status-pill pending">Pending</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="step-box">
          <div class="step-num blue">3</div>
          <strong>Accept Bid</strong>
          <span class="status-pill accepted">Accepted</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="step-box">
          <div class="step-num neon">4</div>
          <strong>Deliver & Rate</strong>
          <span class="status-pill completed">Completed</span>
        </div>
      </div>
    </section>
  `,
  styles: `
    /* Hero */
    .hero-section {
      text-align: center;
      padding: 56px 24px 44px;
      background: #090c12;
      border: 1px solid #1e2433;
      border-radius: 24px;
      margin-bottom: 32px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
    }

    .hero-section::before {
      content: '';
      position: absolute;
      top: -100px;
      left: 50%;
      transform: translateX(-50%);
      width: 500px;
      height: 250px;
      background: radial-gradient(circle, rgba(0, 123, 255, 0.25) 0%, transparent 70%);
      pointer-events: none;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      padding: 6px 14px;
      border-radius: 9999px;
      margin-bottom: 20px;
      font-size: 11px;
      font-weight: 800;
      color: #389bff;
      letter-spacing: 0.08em;
    }

    .badge-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #FF073A;
      box-shadow: 0 0 8px #FF073A;
    }

    .hero-section h1 {
      font-size: 44px;
      line-height: 1.15;
      font-weight: 800;
      margin: 0 0 16px;
      letter-spacing: -0.03em;
    }

    .text-gradient {
      background: linear-gradient(135deg, #007BFF 0%, #389bff 50%, #FF073A 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-desc {
      max-width: 620px;
      margin: 0 auto 32px;
      color: #94a3b8;
      font-size: 17px;
      line-height: 1.6;
    }

    .hero-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: 40px;
    }

    .btn-primary-glow {
      display: inline-flex;
      align-items: center;
      padding: 12px 24px;
      background: #007BFF;
      color: #ffffff;
      font-weight: 700;
      font-size: 15px;
      border-radius: 12px;
      text-decoration: none;
      box-shadow: 0 4px 20px rgba(0, 123, 255, 0.4);
      transition: all 0.2s ease;
    }

    .btn-primary-glow:hover {
      background: #0062cc;
      box-shadow: 0 6px 30px rgba(0, 123, 255, 0.65);
      transform: translateY(-2px);
      color: #ffffff;
    }

    .btn-ghost-glow {
      display: inline-flex;
      align-items: center;
      padding: 12px 24px;
      background: rgba(255, 255, 255, 0.05);
      color: #ffffff;
      border: 1px solid #283042;
      font-weight: 600;
      font-size: 15px;
      border-radius: 12px;
      text-decoration: none;
      transition: all 0.2s ease;
    }

    .btn-ghost-glow:hover {
      background: rgba(0, 123, 255, 0.1);
      border-color: #007BFF;
      color: #389bff;
      transform: translateY(-2px);
    }

    .hero-stats {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 28px;
      padding-top: 28px;
      border-top: 1px solid #1a202c;
      flex-wrap: wrap;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stat-val {
      font-size: 22px;
      font-weight: 800;
    }

    .stat-val.blue { color: #007BFF; text-shadow: 0 0 12px rgba(0, 123, 255, 0.5); }
    .stat-val.neon { color: #FF073A; text-shadow: 0 0 12px rgba(255, 7, 58, 0.5); }

    .stat-lbl {
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stat-divider {
      width: 1px;
      height: 32px;
      background: #1a202c;
    }

    /* Grid */
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 28px;
      margin-bottom: 32px;
    }

    .feature-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 20px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      transition: all 0.2s ease;
    }

    .feature-card:hover {
      border-color: #2e374d;
      transform: translateY(-2px);
    }

    .card-tag {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 3px 8px;
      border-radius: 6px;
      align-self: flex-start;
      margin-bottom: 16px;
    }

    .blue-tag {
      background: rgba(0, 123, 255, 0.15);
      color: #389bff;
      border: 1px solid rgba(0, 123, 255, 0.35);
    }

    .neon-tag {
      background: rgba(255, 7, 58, 0.15);
      color: #ff3b60;
      border: 1px solid rgba(255, 7, 58, 0.35);
    }

    .card-icon-wrap {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      margin-bottom: 16px;
    }

    .card-icon-wrap.blue {
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.25);
    }

    .card-icon-wrap.neon {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.25);
    }

    .feature-card h2 {
      margin: 0 0 8px;
      font-size: 24px;
      font-weight: 700;
    }

    .card-sub {
      color: #94a3b8;
      font-size: 14px;
      margin: 0 0 20px;
      line-height: 1.5;
    }

    .spec-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 24px;
    }

    .spec-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13px;
      color: #cbd5e1;
    }

    .spec-check {
      color: #007BFF;
      font-weight: 800;
    }

    .spec-check.neon {
      color: #FF073A;
    }

    .btn-card {
      display: inline-flex;
      align-items: center;
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.2s ease;
    }

    .btn-card.blue {
      background: #007BFF;
      color: #ffffff;
      box-shadow: 0 2px 12px rgba(0, 123, 255, 0.3);
    }

    .btn-card.blue:hover {
      background: #0062cc;
      box-shadow: 0 4px 20px rgba(0, 123, 255, 0.5);
      color: #ffffff;
    }

    .btn-card.neon {
      background: #FF073A;
      color: #ffffff;
      box-shadow: 0 2px 12px rgba(255, 7, 58, 0.3);
    }

    .btn-card.neon:hover {
      background: #e00030;
      box-shadow: 0 4px 20px rgba(255, 7, 58, 0.5);
      color: #ffffff;
    }

    .quick-jump {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px dashed #1e2433;
    }

    .quick-jump label span {
      display: block;
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .input-row {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }

    .input-row input {
      width: 80px;
      padding: 8px 12px;
      font-size: 13px;
    }

    .btn-outline-sm {
      padding: 8px 14px;
      border: 1px solid #283042;
      border-radius: 8px;
      color: #389bff;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      background: rgba(0, 123, 255, 0.08);
      transition: all 0.15s ease;
    }

    .btn-outline-sm:hover {
      background: rgba(0, 123, 255, 0.2);
      border-color: #007BFF;
      color: #ffffff;
    }

    /* Flow Card */
    .flow-card {
      background: #090c12;
      border: 1px solid #1e2433;
      border-radius: 20px;
      padding: 32px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }

    .flow-header {
      margin-bottom: 24px;
    }

    .flow-header h3 {
      margin: 0 0 6px;
      font-size: 20px;
    }

    .flow-header p {
      margin: 0;
      font-size: 14px;
    }

    .steps-flow {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .step-box {
      flex: 1;
      min-width: 140px;
      background: #0f121a;
      border: 1px solid #1e2433;
      border-radius: 14px;
      padding: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .step-num {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 14px;
      color: #ffffff;
    }

    .step-num.blue {
      background: #007BFF;
      box-shadow: 0 0 12px rgba(0, 123, 255, 0.5);
    }

    .step-num.neon {
      background: #FF073A;
      box-shadow: 0 0 12px rgba(255, 7, 58, 0.5);
    }

    .step-box strong {
      font-size: 14px;
      color: #ffffff;
    }

    .step-box span {
      font-size: 12px;
      color: #94a3b8;
    }

    .flow-arrow {
      font-size: 20px;
      color: #64748b;
    }

    .status-pill {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 9999px;
    }

    .status-pill.pending {
      background: rgba(234, 179, 8, 0.15);
      border: 1px solid rgba(234, 179, 8, 0.35);
      color: #facc15;
    }

    .status-pill.accepted {
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
    }

    .status-pill.completed {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #34d399;
    }
  `,
})
export class Home {
  jobId = signal('1');
}
