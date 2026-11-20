import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="form-container">
      <div class="form-header">
        <span class="header-badge">CLIENT PORTAL</span>
        <h2>Post a New Micro-Job</h2>
        <p class="header-desc">Define your requirements, set a budget in TND, and receive tailored student proposals.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="job-form">
        <div class="field-group">
          <label for="title">Job Title *</label>
          <input id="title" type="text" formControlName="title" placeholder="e.g. Modern Logo Redesign in Figma" />
          @if (f.title.touched && f.title.invalid) {
            <small class="error-msg">Title must be at least 3 characters.</small>
          }
        </div>

        <div class="field-group">
          <label for="desc">Detailed Description *</label>
          <textarea id="desc" formControlName="description" rows="5" placeholder="Describe the task, deliverables, and expectations in detail..."></textarea>
          @if (f.description.touched && f.description.invalid) {
            <small class="error-msg">Description must be at least 10 characters.</small>
          }
        </div>

        <div class="row-2">
          <div class="field-group">
            <label for="budget">Budget (TND) *</label>
            <input id="budget" type="number" formControlName="budget" min="1" placeholder="e.g. 50" />
            @if (f.budget.touched && f.budget.invalid) {
              <small class="error-msg">Budget must be greater than 0.</small>
            }
          </div>

          <div class="field-group">
            <label for="deadline">Target Deadline (Optional)</label>
            <input id="deadline" type="date" formControlName="deadline" />
          </div>
        </div>

        <div class="field-group">
          <label for="skills">Skills Needed (Comma separated)</label>
          <input id="skills" type="text" formControlName="skillsRaw" placeholder="e.g. Angular, Python, UI Design, Math" />
          <small class="field-hint">Used for search indexing and freelancer recommendations.</small>
        </div>

        @if (error()) {
          <div class="alert-box error">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert-box success">✓ Micro-job published successfully! Redirecting...</div>
        }

        <div class="form-actions">
          <button type="submit" class="btn-submit" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Publishing Task...' : '🚀 Publish Micro-Job' }}
          </button>
          <button type="button" class="btn-cancel" (click)="cancel()">Cancel</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .form-container {
      max-width: 680px;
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
      font-size: 28px;
    }

    .header-desc {
      margin: 0;
      color: #94a3b8;
      font-size: 14px;
    }

    .job-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    @media (max-width: 600px) {
      .row-2 {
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

    .field-hint {
      color: #64748b;
      font-size: 12px;
    }

    .error-msg {
      color: #FF073A;
      font-size: 12px;
      font-weight: 500;
    }

    .alert-box {
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
    }

    .alert-box.error {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60;
    }

    .alert-box.success {
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #34d399;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      align-items: center;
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
      transition: all 0.2s ease;
    }

    .btn-cancel:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
  `,
})
export class JobForm {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private service = inject(JobService);

  loading = signal(false);
  error = signal('');
  success = signal(false);

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    budget: [0, [Validators.required, Validators.min(1)]],
    skillsRaw: [''],
    deadline: [''],
  });

  get f() {
    return this.form.controls;
  }

  cancel() {
    this.router.navigate(['/jobs']);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');

    const { title, description, budget, skillsRaw, deadline } = this.form.getRawValue();
    const skills = skillsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    this.service
      .create({ title, description, budget, skills, deadline: deadline || null })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.success.set(true);
          setTimeout(() => this.router.navigate(['/jobs']), 1000);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err.error?.message ?? 'Something went wrong');
        },
      });
  }
}
