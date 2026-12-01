import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CurrentUser } from '../../core/services/current-user';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule, CommonModule],
  template: `
    <!-- ── 1. Hero Section ──────────────────────────────────────────────────────── -->
    <section class="hero-section">
      <div class="hero-ambient-glow"></div>
      <div class="hero-badge">
        <span class="badge-dot"></span>
        <span>CAMPUS MICRO-JOB MARKETPLACE</span>
      </div>

      <h1>Work & Hire Smarter <br><span class="text-gradient">Within Your University</span></h1>
      <p class="hero-desc">
        Post small micro-tasks, submit tailored pitches, and connect client students with talented university peers with 100% secure Escrow payments.
      </p>

      <div class="hero-actions">
        @if (currentUser.isClient) {
          <a class="btn-primary-glow" routerLink="/jobs/new">
            <span>+ Post a New Job</span>
          </a>
          <a class="btn-ghost-glow" routerLink="/jobs">
            <span>💼 View My Posted Jobs</span>
          </a>
        } @else {
          <a class="btn-primary-glow" routerLink="/search">
            <span>🔍 Browse Active Gigs</span>
          </a>
          <a class="btn-ghost-glow" routerLink="/proposals/mine">
            <span>📬 My Proposals</span>
          </a>
        }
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
          <span class="stat-lbl">Escrow Protection</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-val neon">TND</span>
          <span class="stat-lbl">Local Currency</span>
        </div>
      </div>
    </section>

    <!-- ── 2. Platform Metrics & Trust Counters ─────────────────────────────────── -->
    <section class="metrics-banner">
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-icon">🚀</div>
          <div class="metric-data">
            <strong>1,480+</strong>
            <span>Completed Micro-Gigs</span>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon">⭐</div>
          <div class="metric-data">
            <strong class="text-blue">4.95 / 5</strong>
            <span>Average Delivery Rating</span>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon">⚡</div>
          <div class="metric-data">
            <strong class="text-neon">&lt; 2 Hours</strong>
            <span>Average Bid Response</span>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon">🛡️</div>
          <div class="metric-data">
            <strong>0 TND</strong>
            <span>Hidden Fees or Tax</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ── 3. Popular In-Demand Categories ────────────────────────────────────── -->
    <section class="home-section">
      <div class="section-head">
        <div>
          <span class="section-tag blue">EXPLORE CATEGORIES</span>
          <h2>In-Demand Campus Disciplines</h2>
        </div>
        <a class="head-link" routerLink="/search">View All Gigs →</a>
      </div>

      <div class="categories-grid">
        @for (cat of categories; track cat.title) {
          <a class="category-card" [routerLink]="['/search']" [queryParams]="{ q: cat.title }">
            <div class="cat-icon-box">{{ cat.icon }}</div>
            <div class="cat-body">
              <h3>{{ cat.title }}</h3>
              <p>{{ cat.desc }}</p>
              <div class="cat-skills">
                @for (sk of cat.skills; track sk) {
                  <span class="cat-skill-chip">{{ sk }}</span>
                }
              </div>
            </div>
            <span class="cat-explore">Explore →</span>
          </a>
        }
      </div>
    </section>

    <!-- ── 4. Featured Projects & Live Jobs ───────────────────────────────────── -->
    <section class="home-section">
      <div class="section-head">
        <div>
          <span class="section-tag neon">ACTIVE MARKETPLACE</span>
          <h2>Featured Micro-Jobs Looking for Talent</h2>
        </div>
        <a class="head-link" routerLink="/search">Browse All Listings →</a>
      </div>

      <div class="featured-jobs-grid">
        @for (job of featuredJobs; track job.id) {
          <div class="featured-job-card">
            <div class="job-card-top">
              <span class="job-category-badge">{{ job.category }}</span>
              <span class="job-budget">{{ job.budget }} TND</span>
            </div>

            <h3 class="job-title">{{ job.title }}</h3>
            <p class="job-desc">{{ job.desc }}</p>

            <div class="job-skills-wrap">
              @for (skill of job.skills; track skill) {
                <span class="skill-pill">{{ skill }}</span>
              }
            </div>

            <div class="job-card-footer">
              <div class="job-meta">
                <span>⏱️ {{ job.deadline }}</span>
                <span>📬 {{ job.bids }} bids</span>
              </div>
              <a [routerLink]="['/search']" [queryParams]="{ q: job.title }" class="btn-pitch">
                Send Proposal →
              </a>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- ── 5. Featured Student Freelancers ────────────────────────────────────── -->
    <section class="home-section">
      <div class="section-head">
        <div>
          <span class="section-tag blue">VERIFIED PROFILES</span>
          <h2>Top-Rated Campus Freelancers</h2>
        </div>
        <a class="head-link" routerLink="/search">Find More Talent →</a>
      </div>

      <div class="freelancers-grid">
        @for (free of featuredFreelancers; track free.name) {
          <div class="freelancer-card">
            <div class="freelancer-header">
              <div class="freelancer-avatar">{{ free.avatar }}</div>
              <div class="freelancer-info">
                <h4>{{ free.name }}</h4>
                <span class="university-pill">{{ free.university }}</span>
              </div>
              <div class="rating-badge">⭐ {{ free.rating }}</div>
            </div>

            <p class="freelancer-bio">{{ free.bio }}</p>

            <div class="freelancer-skills">
              @for (s of free.skills; track s) {
                <span class="freelancer-skill-tag">{{ s }}</span>
              }
            </div>

            <div class="freelancer-footer">
              <div class="rate-info">
                <small>Starting from</small>
                <strong>{{ free.rate }} TND</strong>
              </div>
              <a routerLink="/search" class="btn-hire">Hire Student</a>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- ── 6. Escrow Payment & Multi-Method Guarantee ─────────────────────────── -->
    <section class="escrow-banner">
      <div class="escrow-content">
        <span class="section-tag neon">100% ESCROW PROTECTION</span>
        <h2>Tunisian Local Payment Methods Supported</h2>
        <p class="escrow-sub">
          Funds are held safely in platform escrow upon bid acceptance. Payment is released to the student freelancer only after the client approves the completed deliverables.
        </p>

        <div class="payment-badges-row">
          <div class="pay-badge">
            <span class="pay-icon">💳</span>
            <div>
              <strong>Carte Bancaire / CIB</strong>
              <small>Visa & Mastercard instant auth</small>
            </div>
          </div>

          <div class="pay-badge">
            <span class="pay-icon">📲</span>
            <div>
              <strong>D17 Mobile Post</strong>
              <small>Poste Tunisienne instant push</small>
            </div>
          </div>

          <div class="pay-badge">
            <span class="pay-icon">⚡</span>
            <div>
              <strong>Flouci / Sobflous</strong>
              <small>Digital mobile wallet app</small>
            </div>
          </div>

          <div class="pay-badge">
            <span class="pay-icon">🛡️</span>
            <div>
              <strong>Zero Hidden Commission</strong>
              <small>100% of price goes to freelancer</small>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── 7. How It Works (Client vs Freelancer Dual Flow) ──────────────────── -->
    <section class="home-section">
      <div class="section-head text-center-wrap">
        <span class="section-tag blue">SEAMLESS WORKFLOW</span>
        <h2>How Campus Micro-Jobs Works</h2>
        <p class="section-lead">A transparent 4-step process designed specifically for busy university students.</p>
      </div>

      <div class="dual-workflow-grid">
        <!-- Client Track -->
        <div class="flow-track-card">
          <div class="track-header">
            <span class="track-tag blue">FOR CLIENTS / EMPLOYERS</span>
            <h3>Post & Hire Talent</h3>
          </div>

          <div class="flow-steps-vertical">
            <div class="flow-step-item">
              <span class="step-num blue">1</span>
              <div>
                <strong>Post Your Micro-Task</strong>
                <p>Describe your requirements, select skills needed, and define your TND budget.</p>
              </div>
            </div>

            <div class="flow-step-item">
              <span class="step-num blue">2</span>
              <div>
                <strong>Receive Tailored Bids</strong>
                <p>Campus peers submit their price, delivery time, and previous work examples.</p>
              </div>
            </div>

            <div class="flow-step-item">
              <span class="step-num blue">3</span>
              <div>
                <strong>Secure Funds in Escrow</strong>
                <p>Accept the best proposal and deposit funds securely via Card, D17, or Flouci.</p>
              </div>
            </div>

            <div class="flow-step-item">
              <span class="step-num blue">4</span>
              <div>
                <strong>Review & Release Payment</strong>
                <p>Approve the completed files. The system instantly pays out the freelancer.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Freelancer Track -->
        <div class="flow-track-card">
          <div class="track-header">
            <span class="track-tag neon">FOR STUDENT FREELANCERS</span>
            <h3>Earn Side Income</h3>
          </div>

          <div class="flow-steps-vertical">
            <div class="flow-step-item">
              <span class="step-num neon">1</span>
              <div>
                <strong>Explore Active Gigs</strong>
                <p>Browse campus tasks matching your development, design, or tutoring skills.</p>
              </div>
            </div>

            <div class="flow-step-item">
              <span class="step-num neon">2</span>
              <div>
                <strong>Send a Convincing Pitch</strong>
                <p>Propose your price and estimated delivery turnaround to stand out from others.</p>
              </div>
            </div>

            <div class="flow-step-item">
              <span class="step-num neon">3</span>
              <div>
                <strong>Deliver High Quality Work</strong>
                <p>Work confidently knowing the client's money is guaranteed in escrow balance.</p>
              </div>
            </div>

            <div class="flow-step-item">
              <span class="step-num neon">4</span>
              <div>
                <strong>Get Paid 100% Directly</strong>
                <p>Receive your earnings in full with 0% platform cuts and collect 5-star ratings.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── 8. Key Benefits & Why Choose Us ───────────────────────────────────── -->
    <section class="benefits-section">
      <div class="section-head text-center-wrap">
        <span class="section-tag neon">CORE ADVANTAGES</span>
        <h2>Why Students Prefer Micro-Jobs</h2>
        <p class="section-lead">The fastest, safest way to monetize student skills on campus.</p>
      </div>

      <div class="benefits-grid">
        <div class="benefit-box">
          <div class="benefit-icon">🛡️</div>
          <h3>Escrow Safety Guarantee</h3>
          <p>Clients never risk paying for incomplete work, and freelancers are guaranteed payment once the job is approved.</p>
        </div>

        <div class="benefit-box">
          <div class="benefit-icon">🎓</div>
          <h3>Verified University Network</h3>
          <p>Collaborate with verified fellow students from top engineering, business, and art universities across Tunisia.</p>
        </div>

        <div class="benefit-box">
          <div class="benefit-icon">💰</div>
          <h3>Zero Commission Policy</h3>
          <p>Unlike global platforms taking 20%, we charge 0% on student freelance earnings. What you quote is what you get.</p>
        </div>

        <div class="benefit-box">
          <div class="benefit-icon">⚡</div>
          <h3>Rapid Delivery</h3>
          <p>Micro-tasks are designed for short 24h–72h turnaround, ideal for urgent course projects and quick fixes.</p>
        </div>

        <div class="benefit-box">
          <div class="benefit-icon">💳</div>
          <h3>Tunisian Dinars (TND)</h3>
          <p>No foreign currency exchange fees or complicated international bank transfers. Clean local payouts.</p>
        </div>

        <div class="benefit-box">
          <div class="benefit-icon">🌟</div>
          <h3>CV & Portfolio Growth</h3>
          <p>Build an undeniable track record of real delivered projects, verified client reviews, and practical experience.</p>
        </div>
      </div>
    </section>

    <!-- ── 9. Interactive Student Earnings Estimator ─────────────────────────── -->
    <section class="calculator-card">
      <div class="calc-head">
        <span class="section-tag blue">EARNINGS CALCULATOR</span>
        <h3>How Much Can You Earn as a Student Freelancer?</h3>
        <p>Estimate your potential monthly side-income by pitching for campus gigs during spare hours.</p>
      </div>

      <div class="calc-body">
        <div class="calc-slider-block">
          <div class="slider-row">
            <label>Tasks completed per week:</label>
            <span class="slider-value blue-text">{{ tasksPerWeek() }} gigs / week</span>
          </div>
          <input
            type="range"
            min="1"
            max="15"
            step="1"
            [value]="tasksPerWeek()"
            (input)="onTasksChange($event)"
            class="custom-range"
          />
        </div>

        <div class="calc-slider-block">
          <div class="slider-row">
            <label>Average task budget:</label>
            <span class="slider-value neon-text">{{ avgPrice() }} TND</span>
          </div>
          <input
            type="range"
            min="20"
            max="300"
            step="10"
            [value]="avgPrice()"
            (input)="onPriceChange($event)"
            class="custom-range neon-range"
          />
        </div>

        <div class="calc-result-box">
          <div class="calc-result-item">
            <small>Estimated Monthly Income</small>
            <strong class="result-amount blue-glow">{{ monthlyEarnings() }} <span class="curr">TND</span></strong>
          </div>
          <div class="calc-result-divider"></div>
          <div class="calc-result-item">
            <small>Platform Fee Deducted</small>
            <strong class="result-fee">0.00 TND <span class="badge-free">100% YOURS</span></strong>
          </div>
        </div>
      </div>
    </section>

    <!-- ── 10. Client Testimonials & Peer Reviews ────────────────────────────── -->
    <section class="home-section">
      <div class="section-head text-center-wrap">
        <span class="section-tag blue">COMMUNITY FEEDBACK</span>
        <h2>Loved by Students & Campus Teams</h2>
        <p class="section-lead">Here is what clients and freelancers are saying about our marketplace.</p>
      </div>

      <div class="testimonials-grid">
        @for (t of testimonials; track t.author) {
          <div class="testimonial-card">
            <div class="testimonial-stars">★★★★★</div>
            <p class="testimonial-quote">"{{ t.quote }}"</p>
            <div class="testimonial-author">
              <div class="author-avatar">{{ t.initial }}</div>
              <div>
                <strong>{{ t.author }}</strong>
                <small>{{ t.role }} • {{ t.school }}</small>
              </div>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- ── 11. Interactive FAQ Section (Accordion) ───────────────────────────── -->
    <section class="home-section faq-section">
      <div class="section-head text-center-wrap">
        <span class="section-tag neon">FREQUENTLY ASKED QUESTIONS</span>
        <h2>Got Questions? We Have Answers</h2>
        <p class="section-lead">Everything you need to know about getting started on Micro-Jobs.</p>
      </div>

      <div class="faq-accordion">
        @for (item of faqs; track item.q; let i = $index) {
          <div class="faq-item" [class.open]="openFaqIndex() === i">
            <button type="button" class="faq-question" (click)="toggleFaq(i)">
              <span>{{ item.q }}</span>
              <span class="faq-icon">{{ openFaqIndex() === i ? '−' : '+' }}</span>
            </button>
            @if (openFaqIndex() === i) {
              <div class="faq-answer">
                <p>{{ item.a }}</p>
              </div>
            }
          </div>
        }
      </div>
    </section>

    <!-- ── 12. Dual Call-to-Action (CTA) Banners ──────────────────────────────── -->
    <section class="cta-dual-section">
      <div class="cta-banner cta-blue">
        <div class="cta-badge">CLIENTS & RECRUITERS</div>
        <h3>Need a Project Completed Fast?</h3>
        <p>Post your micro-job in less than a minute and start receiving proposals from skilled university students today.</p>
        <a routerLink="/jobs/new" class="btn-cta-blue">+ Post a Micro-Job Now</a>
      </div>

      <div class="cta-banner cta-neon">
        <div class="cta-badge neon">STUDENTS & FREELANCERS</div>
        <h3>Ready to Monetize Your Talents?</h3>
        <p>Browse open tasks in coding, design, and tutoring, send your bids, and get paid 100% of your earnings via Escrow.</p>
        <a routerLink="/search" class="btn-cta-neon">🔍 Explore Active Gigs</a>
      </div>
    </section>
  `,
  styles: `
    /* ==========================================================================
       HOME PAGE STYLES - DEEP DARK THEME (NOIR PROFOND / BLEU ÉLECTRIQUE / ROUGE NÉON)
       ========================================================================== */

    /* ── Hero ── */
    .hero-section {
      text-align: center;
      padding: 64px 24px 50px;
      background: #07090e;
      border: 1px solid #1a2336;
      border-radius: 28px;
      margin-bottom: 40px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
      animation: fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .hero-ambient-glow {
      position: absolute;
      top: -120px;
      left: 50%;
      transform: translateX(-50%);
      width: 600px;
      height: 300px;
      background: radial-gradient(circle, rgba(0, 123, 255, 0.28) 0%, rgba(255, 7, 58, 0.08) 60%, transparent 80%);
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
      margin-bottom: 22px;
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
      box-shadow: 0 0 10px #FF073A;
    }

    .hero-section h1 {
      font-size: clamp(34px, 5vw, 54px);
      line-height: 1.15;
      margin: 0 0 18px;
      font-weight: 800;
      letter-spacing: -0.03em;
    }

    .text-gradient {
      background: linear-gradient(135deg, #007BFF 0%, #389bff 50%, #ffffff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-desc {
      max-width: 620px;
      margin: 0 auto 32px;
      font-size: clamp(15px, 2vw, 17px);
      line-height: 1.6;
      color: #94a3b8;
    }

    .hero-actions {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-bottom: 44px;
      flex-wrap: wrap;
    }

    .btn-primary-glow {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      padding: 14px 28px;
      border-radius: 14px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.01em;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.22);
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.45), 0 1px 2px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3);
      transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      gap: 10px;
      position: relative;
      overflow: hidden;
    }
    .btn-primary-glow:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      transform: translateY(-2.5px);
      box-shadow: 0 8px 30px rgba(0, 123, 255, 0.65), 0 0 20px rgba(0, 123, 255, 0.4);
      color: #ffffff;
    }
    .btn-primary-glow:active {
      transform: translateY(0);
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.4);
    }

    .btn-ghost-glow {
      background: rgba(14, 18, 28, 0.85);
      border: 1px solid #1e283d;
      color: #e2e8f0;
      padding: 14px 28px;
      border-radius: 14px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.01em;
      text-decoration: none;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06);
      transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .btn-ghost-glow:hover {
      background: #141c2c;
      border-color: rgba(0, 123, 255, 0.5);
      color: #ffffff;
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5), 0 0 16px rgba(0, 123, 255, 0.25);
    }
    .btn-ghost-glow:active {
      transform: translateY(0);
    }

    .hero-stats {
      display: inline-flex;
      align-items: center;
      background: #04060a;
      border: 1px solid #161c28;
      border-radius: 16px;
      padding: 16px 28px;
      gap: 24px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
      flex-wrap: wrap;
      justify-content: center;
    }
    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .stat-val {
      font-size: 24px;
      font-weight: 800;
      line-height: 1.1;
    }
    .stat-val.blue { color: #007BFF; text-shadow: 0 0 15px rgba(0, 123, 255, 0.4); }
    .stat-val.neon { color: #FF073A; text-shadow: 0 0 15px rgba(255, 7, 58, 0.4); }
    .stat-lbl {
      font-size: 11px;
      color: #94a3b8;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-top: 2px;
    }
    .stat-divider {
      width: 1px;
      height: 30px;
      background: #1e2433;
    }

    /* ── Metrics Banner ── */
    .metrics-banner {
      margin-bottom: 40px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .metric-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 18px 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                  border-color 0.25s ease,
                  box-shadow 0.25s ease;
    }
    .metric-card:hover {
      border-color: rgba(0, 123, 255, 0.45);
      transform: translateY(-3px);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5), 0 0 18px rgba(0, 123, 255, 0.14);
    }
    .metric-card:hover .metric-icon {
      transform: scale(1.1);
      border-color: rgba(0, 123, 255, 0.45);
    }
    .metric-icon {
      font-size: 28px;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: #0d121c;
      border: 1px solid #1e2433;
      display: grid;
      place-items: center;
      transition: transform 0.22s ease, border-color 0.22s ease;
    }
    .metric-data {
      display: flex;
      flex-direction: column;
    }
    .metric-data strong {
      font-size: 22px;
      color: #ffffff;
      font-weight: 800;
    }
    .metric-data span {
      font-size: 12px;
      color: #94a3b8;
    }
    .text-blue { color: #389bff !important; }
    .text-neon { color: #ff3b60 !important; }

    /* ── Section Common ── */
    .home-section {
      margin-bottom: 48px;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 12px;
    }
    .text-center-wrap {
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .section-head h2 {
      margin: 6px 0 0;
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
    }
    .section-lead {
      color: #94a3b8;
      font-size: 14px;
      margin: 6px 0 0;
      max-width: 580px;
    }
    .section-tag {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 3px 8px;
      border-radius: 6px;
      text-transform: uppercase;
    }
    .section-tag.blue {
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
    }
    .section-tag.neon {
      background: rgba(255, 7, 58, 0.15);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60;
    }
    .head-link {
      color: #007BFF;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
    }
    .head-link:hover { text-decoration: underline; }

    /* ── Categories Grid ── */
    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 18px;
    }
    .category-card {
      background: #090c13;
      border: 1px solid #1a2233;
      border-radius: 18px;
      padding: 22px;
      text-decoration: none;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: all 0.2s ease;
      position: relative;
    }
    .category-card:hover {
      border-color: #007BFF;
      background: #0e1422;
      transform: translateY(-3px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 123, 255, 0.2);
    }
    .cat-icon-box {
      font-size: 28px;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(0, 123, 255, 0.1);
      border: 1px solid rgba(0, 123, 255, 0.25);
      display: grid;
      place-items: center;
    }
    .cat-body h3 {
      margin: 0 0 6px;
      font-size: 17px;
      color: #ffffff;
    }
    .cat-body p {
      margin: 0 0 12px;
      font-size: 13px;
      color: #94a3b8;
      line-height: 1.5;
    }
    .cat-skills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .cat-skill-chip {
      font-size: 11px;
      padding: 3px 8px;
      border-radius: 6px;
      background: #121724;
      border: 1px solid #1e293b;
      color: #cbd5e1;
    }
    .cat-explore {
      font-size: 12px;
      font-weight: 700;
      color: #007BFF;
      margin-top: auto;
    }

    /* ── Featured Jobs Grid ── */
    .featured-jobs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 18px;
    }
    .featured-job-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 18px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: all 0.2s ease;
    }
    .featured-job-card:hover {
      border-color: rgba(255, 7, 58, 0.4);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(255, 7, 58, 0.15);
    }
    .job-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .job-category-badge {
      font-size: 11px;
      font-weight: 700;
      color: #389bff;
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.3);
      padding: 3px 8px;
      border-radius: 6px;
    }
    .job-budget {
      font-size: 18px;
      font-weight: 800;
      color: #007BFF;
    }
    .job-title {
      margin: 0;
      font-size: 16px;
      color: #ffffff;
    }
    .job-desc {
      margin: 0;
      font-size: 13px;
      color: #94a3b8;
      line-height: 1.4;
      flex: 1;
    }
    .job-skills-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .skill-pill {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 6px;
      background: #0d121c;
      border: 1px solid #1e2433;
      color: #cbd5e1;
    }
    .job-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid #141c2a;
    }
    .job-meta {
      display: flex;
      gap: 10px;
      font-size: 11px;
      color: #64748b;
    }
    .btn-pitch {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #ffffff;
      padding: 7px 14px;
      border-radius: 9px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn-pitch:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      color: #ffffff;
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.55);
      transform: translateY(-1.5px);
    }

    /* ── Freelancers Grid ── */
    .freelancers-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 18px;
    }
    .freelancer-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 18px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: all 0.2s ease;
    }
    .freelancer-card:hover {
      border-color: rgba(0, 123, 255, 0.4);
      transform: translateY(-2px);
    }
    .freelancer-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .freelancer-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, #007BFF, #0056b3);
      color: #ffffff;
      font-weight: 800;
      font-size: 16px;
      display: grid;
      place-items: center;
      box-shadow: 0 0 12px rgba(0, 123, 255, 0.4);
    }
    .freelancer-info {
      flex: 1;
    }
    .freelancer-info h4 {
      margin: 0 0 2px;
      font-size: 15px;
      color: #ffffff;
    }
    .university-pill {
      font-size: 11px;
      color: #94a3b8;
    }
    .rating-badge {
      font-size: 12px;
      font-weight: 700;
      color: #f59e0b;
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.3);
      padding: 3px 6px;
      border-radius: 6px;
    }
    .freelancer-bio {
      margin: 0;
      font-size: 12px;
      color: #94a3b8;
      line-height: 1.4;
      flex: 1;
    }
    .freelancer-skills {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .freelancer-skill-tag {
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 4px;
      background: #0d121c;
      border: 1px solid #1e2433;
      color: #389bff;
      font-weight: 600;
    }
    .freelancer-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      border-top: 1px solid #141c2a;
    }
    .rate-info {
      display: flex;
      flex-direction: column;
    }
    .rate-info small { font-size: 10px; color: #64748b; }
    .rate-info strong { font-size: 15px; color: #ffffff; }
    .btn-hire {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #ffffff;
      padding: 7px 14px;
      border-radius: 9px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      box-shadow: 0 2px 10px rgba(0, 123, 255, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn-hire:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      color: #ffffff;
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.55);
      transform: translateY(-1.5px);
    }

    /* ── Escrow Banner ── */
    .escrow-banner {
      background: #07090e;
      border: 1px solid #1a2336;
      border-radius: 24px;
      padding: 36px 28px;
      margin-bottom: 48px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }
    .escrow-content h2 {
      margin: 8px 0;
      font-size: 26px;
      color: #ffffff;
    }
    .escrow-sub {
      color: #94a3b8;
      font-size: 14px;
      max-width: 680px;
      line-height: 1.5;
      margin: 0 0 24px;
    }
    .payment-badges-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
    }
    .pay-badge {
      background: #05070a;
      border: 1px solid #1a2233;
      border-radius: 14px;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .pay-icon { font-size: 24px; }
    .pay-badge strong { display: block; font-size: 13px; color: #ffffff; }
    .pay-badge small { color: #64748b; font-size: 11px; }

    /* ── Dual Workflow Tracks ── */
    .dual-workflow-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 20px;
    }
    .flow-track-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 20px;
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .track-header {
      border-bottom: 1px solid #141c2a;
      padding-bottom: 14px;
    }
    .track-tag {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 3px 8px;
      border-radius: 6px;
    }
    .track-tag.blue { background: rgba(0, 123, 255, 0.15); color: #389bff; }
    .track-tag.neon { background: rgba(255, 7, 58, 0.15); color: #ff3b60; }
    .track-header h3 { margin: 8px 0 0; font-size: 20px; color: #ffffff; }

    .flow-steps-vertical {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .flow-step-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }
    .flow-step-item .step-num {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 12px;
      color: #ffffff;
      flex-shrink: 0;
    }
    .step-num.blue { background: #007BFF; }
    .step-num.neon { background: #FF073A; }
    .flow-step-item strong { display: block; font-size: 14px; color: #ffffff; margin-bottom: 2px; }
    .flow-step-item p { margin: 0; font-size: 12px; color: #94a3b8; line-height: 1.4; }

    /* ── Benefits Section ── */
    .benefits-section {
      margin-bottom: 48px;
    }
    .benefits-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 18px;
    }
    .benefit-box {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 18px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: all 0.2s ease;
    }
    .benefit-box:hover {
      border-color: rgba(0, 123, 255, 0.4);
      transform: translateY(-2px);
    }
    .benefit-icon { font-size: 28px; }
    .benefit-box h3 { margin: 0; font-size: 16px; color: #ffffff; }
    .benefit-box p { margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5; }

    /* ── Calculator ── */
    .calculator-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 20px;
      padding: 30px;
      margin-bottom: 48px;
    }
    .calc-head { margin-bottom: 24px; }
    .calc-head h3 { margin: 6px 0 2px; font-size: 20px; color: #ffffff; }
    .calc-head p { margin: 0; color: #94a3b8; font-size: 13px; }
    .calc-body {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      align-items: center;
    }
    @media (max-width: 800px) { .calc-body { grid-template-columns: 1fr; } }
    .calc-slider-block { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; }
    .slider-row { display: flex; justify-content: space-between; font-size: 13px; color: #cbd5e1; font-weight: 600; }
    .blue-text { color: #007BFF; font-weight: 800; }
    .neon-text { color: #FF073A; font-weight: 800; }
    .custom-range { width: 100%; accent-color: #007BFF; cursor: pointer; }
    .neon-range { accent-color: #FF073A; }
    .calc-result-box {
      background: #05070a;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .calc-result-item { display: flex; flex-direction: column; gap: 4px; }
    .calc-result-item small { color: #94a3b8; font-size: 11px; text-transform: uppercase; }
    .result-amount { font-size: 32px; font-weight: 900; color: #007BFF; }
    .blue-glow { text-shadow: 0 0 20px rgba(0, 123, 255, 0.4); }
    .curr { font-size: 16px; color: #ffffff; }
    .calc-result-divider { height: 1px; background: #1a2233; }
    .result-fee { font-size: 16px; color: #10b981; display: flex; align-items: center; gap: 8px; }
    .badge-free { font-size: 10px; font-weight: 800; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; padding: 2px 6px; border-radius: 4px; }

    /* ── Testimonials ── */
    .testimonials-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 18px;
    }
    .testimonial-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 18px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .testimonial-stars { color: #f59e0b; font-size: 15px; letter-spacing: 2px; }
    .testimonial-quote { margin: 0; font-size: 13px; color: #cbd5e1; line-height: 1.5; font-style: italic; flex: 1; }
    .testimonial-author { display: flex; align-items: center; gap: 10px; }
    .author-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #007BFF;
      color: #ffffff;
      font-weight: 800;
      font-size: 14px;
      display: grid;
      place-items: center;
    }
    .testimonial-author strong { display: block; font-size: 13px; color: #ffffff; }
    .testimonial-author small { font-size: 11px; color: #64748b; }

    /* ── FAQ ── */
    .faq-section {
      max-width: 800px;
      margin-left: auto;
      margin-right: auto;
    }
    .faq-accordion {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .faq-item {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 14px;
      overflow: hidden;
      transition: all 0.2s ease;
    }
    .faq-item.open {
      border-color: rgba(0, 123, 255, 0.4);
    }
    .faq-question {
      width: 100%;
      background: transparent;
      border: none;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #ffffff;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
    }
    .faq-icon {
      font-size: 18px;
      color: #007BFF;
      font-weight: 800;
    }
    .faq-answer {
      padding: 0 20px 16px;
      color: #94a3b8;
      font-size: 13px;
      line-height: 1.5;
    }
    .faq-answer p { margin: 0; }

    /* ── Dual CTA ── */
    .cta-dual-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 20px;
    }
    @media (max-width: 768px) { .cta-dual-section { grid-template-columns: 1fr; } }
    .cta-banner {
      border-radius: 22px;
      padding: 32px 28px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
    }
    .cta-blue {
      background: linear-gradient(135deg, #050d1a, #08162e);
      border: 1px solid rgba(0, 123, 255, 0.35);
    }
    .cta-neon {
      background: linear-gradient(135deg, #140508, #2a0a10);
      border: 1px solid rgba(255, 7, 58, 0.35);
    }
    .cta-badge {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #389bff;
      background: rgba(0, 123, 255, 0.15);
      align-self: flex-start;
      padding: 3px 8px;
      border-radius: 6px;
    }
    .cta-badge.neon {
      color: #ff3b60;
      background: rgba(255, 7, 58, 0.15);
    }
    .cta-banner h3 { margin: 0; font-size: 22px; color: #ffffff; }
    .cta-banner p { margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5; flex: 1; }
    .btn-cta-blue {
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      padding: 13px 24px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      align-self: flex-start;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 4px 18px rgba(0, 123, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .btn-cta-blue:hover {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 26px rgba(0, 123, 255, 0.65), 0 0 16px rgba(0, 123, 255, 0.35);
      color: #ffffff;
    }
    .btn-cta-neon {
      background: linear-gradient(180deg, #ff2654 0%, #FF073A 60%, #d6002c 100%);
      color: #ffffff;
      padding: 13px 24px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -0.01em;
      text-decoration: none;
      align-self: flex-start;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 4px 18px rgba(255, 7, 58, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .btn-cta-neon:hover {
      background: linear-gradient(180deg, #ff4068 0%, #e60032 60%, #bd0025 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 26px rgba(255, 7, 58, 0.65), 0 0 16px rgba(255, 7, 58, 0.35);
      color: #ffffff;
    }
  `,
})
export class Home {
  currentUser = inject(CurrentUser);

  tasksPerWeek = signal(4);
  avgPrice = signal(60);
  openFaqIndex = signal<number | null>(0);

  monthlyEarnings = computed(() => {
    return this.tasksPerWeek() * this.avgPrice() * 4;
  });

  onTasksChange(event: Event) {
    const val = Number((event.target as HTMLInputElement).value);
    this.tasksPerWeek.set(val);
  }

  onPriceChange(event: Event) {
    const val = Number((event.target as HTMLInputElement).value);
    this.avgPrice.set(val);
  }

  toggleFaq(index: number) {
    if (this.openFaqIndex() === index) {
      this.openFaqIndex.set(null);
    } else {
      this.openFaqIndex.set(index);
    }
  }

  categories = [
    {
      title: 'Web & Mobile Dev',
      icon: '💻',
      desc: 'Angular components, Python scripts, API endpoints, bug fixes and mobile frontends.',
      skills: ['Angular', 'Python', 'Node.js', 'React']
    },
    {
      title: 'UI/UX & Design',
      icon: '🎨',
      desc: 'Figma prototypes, student startup branding, vector logos, presentation decks.',
      skills: ['Figma', 'UI/UX', 'Logo Design', 'Photoshop']
    },
    {
      title: 'Academic Tutoring',
      icon: '📚',
      desc: 'Calculus, Linear Algebra, Physics, university exam prep, and language practice.',
      skills: ['Math', 'Physics', 'Exam Prep', 'English']
    },
    {
      title: 'Content & Copywriting',
      icon: '✍️',
      desc: 'Technical reports, French/English translation, thesis formatting, and proofreading.',
      skills: ['Translation', 'Technical Writing', 'Editing']
    },
    {
      title: 'AI & Data Science',
      icon: '🤖',
      desc: 'Machine Learning models, Pandas data cleaning, automated scrapers, and visualizations.',
      skills: ['Python', 'Machine Learning', 'Pandas', 'Data']
    },
    {
      title: 'Video & Animation',
      icon: '🎬',
      desc: 'Social reels, promo clips, intro animation, subtitle synchronization, and podcast audio.',
      skills: ['Premiere', 'After Effects', 'Reels', 'Audio']
    }
  ];

  featuredJobs = [
    {
      id: 1,
      category: 'Web Dev',
      budget: 250,
      title: 'Responsive Angular 17 Landing Page & Dark Mode',
      desc: 'Need a student frontend dev to build a responsive landing page following our Figma design tokens.',
      skills: ['Angular', 'CSS', 'TypeScript'],
      deadline: '2 days left',
      bids: 3
    },
    {
      id: 2,
      category: 'UI/UX Design',
      budget: 120,
      title: 'Mobile App Wireframes & Figma Prototype',
      desc: 'Designing 5 high-fidelity screens for an on-campus cafeteria food pre-ordering app.',
      skills: ['Figma', 'UI/UX', 'Wireframing'],
      deadline: '3 days left',
      bids: 4
    },
    {
      id: 3,
      category: 'Data Science',
      budget: 90,
      title: 'Python Web Scraper for Academic Research',
      desc: 'Clean Python script to scrape publicly accessible bibliographic data and format it into CSV.',
      skills: ['Python', 'BeautifulSoup', 'Pandas'],
      deadline: '1 day left',
      bids: 2
    }
  ];

  featuredFreelancers = [
    {
      name: 'Omar B.',
      avatar: 'O',
      university: 'INSAT - Software Engineering',
      rating: '5.0 (18 reviews)',
      bio: 'Fullstack Angular & Node.js specialist. Fast delivery and clean documented code.',
      skills: ['Angular', 'TypeScript', 'Node.js', 'Express'],
      rate: 45
    },
    {
      name: 'Yasmine K.',
      avatar: 'Y',
      university: 'ESSTED - Graphic Design',
      rating: '4.9 (24 reviews)',
      bio: 'UI/UX Designer passionate about accessible interfaces, typography, and clean Figma components.',
      skills: ['Figma', 'UI/UX', 'Branding', 'Photoshop'],
      rate: 35
    },
    {
      name: 'Mehdi S.',
      avatar: 'M',
      university: 'ENIT - Computer Science',
      rating: '5.0 (12 reviews)',
      bio: 'Python automation, data cleaning, and academic tutoring for advanced math & algorithms.',
      skills: ['Python', 'Algorithms', 'Data', 'Tutoring'],
      rate: 40
    }
  ];

  testimonials = [
    {
      quote: 'Saved our team during finals week! Hired an Angular dev in 20 minutes and had our module working the next evening.',
      author: 'Rayen B.',
      initial: 'R',
      role: 'Client Student',
      school: 'INSAT'
    },
    {
      quote: 'I make around 450 TND every month in between my university lectures by picking up design and logo tasks.',
      author: 'Salma M.',
      initial: 'S',
      role: 'Freelance Designer',
      school: 'ESSTED'
    },
    {
      quote: 'The escrow guarantee is fantastic. Knowing my payment was protected gave me total confidence to hire on campus.',
      author: 'Khalil T.',
      initial: 'K',
      role: 'Master Student',
      school: 'FST'
    }
  ];

  faqs = [
    {
      q: 'How does the Escrow Payment Guarantee protect both sides?',
      a: 'When a client accepts a freelancer bid, the agreed price is deposited into platform escrow. The funds are securely locked and cannot be removed until the freelancer completes the deliverables and the client clicks "Release Escrow". In case of any disagreement, the platform admin moderates the transaction.'
    },
    {
      q: 'Are there any hidden platform commission fees?',
      a: 'No! The student freelancer receives 100% of the agreed bid price. We believe campus peers should keep every dinar they earn without predatory platform deductions.'
    },
    {
      q: 'Which payment methods can I use in Tunisia?',
      a: 'We support local payment options tailored for Tunisia, including Carte Bancaire / CIB (Visa & Mastercard), D17 Mobile Post from La Poste Tunisienne, and Flouci / Sobflous digital wallets.'
    },
    {
      q: 'Can I be both a Client and a Freelancer?',
      a: 'Yes! Any student can post micro-jobs when they need help, and submit proposals on other listings when they want to earn income.'
    },
    {
      q: 'How does email verification work during signup?',
      a: 'When you register with your student email, a secure 6-digit verification code is generated. Enter the code to verify your account and immediately unlock the marketplace.'
    }
  ];
}
