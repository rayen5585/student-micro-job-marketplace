import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProposalService } from '../proposal.service';
import { CurrentUser } from '../../../core/current-user';

@Component({
  selector: 'app-proposal-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="form-card">
      <div class="form-header">
        <span class="header-badge">FREELANCER PROPOSAL</span>
        <h2>Submit Your Proposal for Job #{{ jobId }}</h2>
        <p class="header-sub">Explain why you are the best student for this task, set your price, and estimate turnaround time.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="pitch-form">
        <div class="field-item">
          <label for="coverLetter">Cover Letter & Proposed Solution *</label>
          <textarea
            id="coverLetter"
            formControlName="coverLetter"
            rows="6"
            placeholder="Introduce your relevant experience, approach to solving the task, and any questions for the client (min 20 chars)..."
          ></textarea>
          @if (f.coverLetter.touched && f.coverLetter.invalid) {
            <small class="error-text">Must be at least 20 characters (max 2000).</small>
          }
        </div>

        <div class="row-fields">
          <div class="field-item">
            <label for="price">Bid Price (TND) *</label>
            <input id="price" type="number" formControlName="price" min="1" placeholder="e.g. 40" />
            @if (f.price.touched && f.price.invalid) {
              <small class="error-text">Price must be at least 1 TND.</small>
            }
          </div>

          <div class="field-item">
            <label for="days">Estimated Turnaround (Days) *</label>
            <input id="days" type="number" formControlName="deliveryDays" min="1" placeholder="e.g. 2" />
            @if (f.deliveryDays.touched && f.deliveryDays.invalid) {
              <small class="error-text">Must be at least 1 day.</small>
            }
          </div>
        </div>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert-success">✓ Proposal submitted! Redirecting to your proposals...</div>
        }

        <div class="form-actions">
          <button type="submit" class="btn-submit" [disabled]="form.invalid || loading() || currentUser.isClient">
            {{ loading() ? 'Submitting Proposal...' : (currentUser.isClient ? 'Clients Cannot Bid' : '🚀 Submit Proposal') }}
          </button>
          <button type="button" class="btn-cancel" (click)="cancel()">Cancel</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .form-card {
      max-width: 640px;
      margin: 0 auto;
      padding: 36px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 20px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
    }

    .form-header {
      margin-bottom: 28px;
    }

    .header-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
      margin-bottom: 12px;
    }

    .form-header h2 {
      margin: 0 0 8px;
      font-size: 26px;
    }

    .header-sub {
      margin: 0;
      color: #94a3b8;
      font-size: 14px;
    }

    .pitch-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .field-item {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .row-fields {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    @media (max-width: 600px) {
      .row-fields {
        grid-template-columns: 1fr;
      }
    }

    label {
      font-size: 13px;
      font-weight: 600;
      color: #cbd5e1;
    }

    input, textarea {
      padding: 12px 14px;
      background: #080a0f;
      border: 1px solid #222838;
      border-radius: 10px;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.2s ease;
    }

    input:focus, textarea:focus {
      outline: none;
      border-color: #007BFF;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.2), 0 0 15px rgba(0, 123, 255, 0.25);
      background: #0b0e15;
    }

    .error-text {
      color: #FF073A;
      font-size: 12px;
      font-weight: 500;
    }

    .alert-error {
      padding: 12px 16px;
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      border-radius: 10px;
      color: #ff3b60;
      font-size: 13px;
    }

    .alert-success {
      padding: 12px 16px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: 10px;
      color: #34d399;
      font-size: 13px;
      font-weight: 600;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 10px;
    }

    .btn-submit {
      flex: 1;
      padding: 13px 20px;
      background: #007BFF;
      color: #ffffff;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 123, 255, 0.35);
      transition: all 0.2s ease;
    }

    .btn-submit:hover:not(:disabled) {
      background: #0062cc;
      box-shadow: 0 6px 25px rgba(0, 123, 255, 0.6);
      transform: translateY(-1px);
    }

    .btn-cancel {
      padding: 13px 20px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid #283042;
      color: #cbd5e1;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
  `,
})
export class ProposalForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(ProposalService);
  currentUser = inject(CurrentUser);

  jobId = Number(this.route.snapshot.paramMap.get('jobId'));
  loading = signal(false);
  error = signal('');
  success = signal(false);

  form = this.fb.nonNullable.group({
    coverLetter: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(2000)]],
    price: [0, [Validators.required, Validators.min(1)]],
    deliveryDays: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
  });

  get f() {
    return this.form.controls;
  }

  ngOnInit() {
    if (this.currentUser.isClient) {
      this.error.set('Clients cannot submit proposals. Only freelancers can pitch on jobs.');
    }
  }

  cancel() {
    this.router.navigate(['/jobs']);
  }

  submit() {
    if (this.currentUser.isClient) {
      this.error.set('Clients cannot submit proposals.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.service.create({ jobId: this.jobId, ...this.form.getRawValue() }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/proposals/mine']), 1000);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Something went wrong');
      },
    });
  }
}
