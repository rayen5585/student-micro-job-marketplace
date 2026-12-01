import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-form',
  imports: [ReactiveFormsModule, FormsModule],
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
          <textarea id="desc" formControlName="description" rows="4" placeholder="Describe the task deliverables, guidelines, and expectations in detail..."></textarea>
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

        <!-- ── Skills Required Section ── -->
        <div class="skills-required-section">
          <div class="section-title-row">
            <label class="section-label">🎯 Skills Required *</label>
            <small class="skills-sub">Select the core competencies needed for this task</small>
          </div>

          <!-- Active Skills Chips -->
          <div class="active-skills-box">
            @if (selectedSkills().length === 0) {
              <span class="no-skills-hint">No skills added yet. Click suggestions below or type a custom skill.</span>
            } @else {
              @for (s of selectedSkills(); track s) {
                <span class="skill-chip">
                  <span>{{ s }}</span>
                  <button type="button" class="btn-remove-skill" (click)="removeSkill(s)" aria-label="Remove skill">×</button>
                </span>
              }
            }
          </div>

          <!-- Add Custom Skill Input -->
          <div class="custom-skill-input-row">
            <input
              type="text"
              [(ngModel)]="customSkillInput"
              [ngModelOptions]="{standalone: true}"
              placeholder="Add another skill (e.g. Next.js, Docker, Canva)..."
              (keyup.enter)="addCustomSkill()"
            />
            <button type="button" class="btn-add-skill" (click)="addCustomSkill()">+ Add</button>
          </div>

          <!-- Quick Suggestion Categories -->
          <div class="suggestions-container">
            <span class="suggestions-label">Quick Suggestions:</span>
            @for (cat of skillCategories; track cat.name) {
              <div class="suggestion-group">
                <span class="cat-label">{{ cat.name }}</span>
                <div class="pills-cluster">
                  @for (sk of cat.skills; track sk) {
                    <button
                      type="button"
                      class="skill-pill"
                      [class.selected]="hasSkill(sk)"
                      (click)="toggleSkill(sk)">
                      {{ sk }}
                      @if (hasSkill(sk)) { <span class="check">✓</span> }
                    </button>
                  }
                </div>
              </div>
            }
          </div>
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
      max-width: 720px;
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
      color: #ffffff;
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

    label, .section-label {
      font-size: 13px;
      font-weight: 700;
      color: #cbd5e1;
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

    input[type='text'],
    input[type='number'],
    input[type='date'],
    textarea {
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 10px;
      padding: 12px 14px;
      color: #ffffff;
      font-size: 14px;
      outline: none;
      transition: all 0.2s ease;
      font-family: inherit;
    }

    input:focus, textarea:focus {
      border-color: #007BFF;
      box-shadow: 0 0 15px rgba(0, 123, 255, 0.25);
    }

    .error-msg {
      color: #FF073A;
      font-size: 12px;
    }

    /* ── Skills Required Section ── */
    .skills-required-section {
      background: #090c12;
      border: 1px solid #1a2233;
      border-radius: 14px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .section-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .skills-sub {
      color: #94a3b8;
      font-size: 12px;
    }

    .active-skills-box {
      min-height: 44px;
      padding: 8px 12px;
      background: #06080d;
      border: 1px dashed #222d42;
      border-radius: 10px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .no-skills-hint {
      color: #64748b;
      font-size: 12px;
      font-style: italic;
    }

    .skill-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(0, 123, 255, 0.2);
      border: 1px solid rgba(0, 123, 255, 0.45);
      color: #389bff;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
    }

    .btn-remove-skill {
      background: transparent;
      border: none;
      color: #ff3b60;
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
      padding: 0 2px;
    }

    .btn-remove-skill:hover {
      color: #ffffff;
    }

    .custom-skill-input-row {
      display: flex;
      gap: 10px;
    }

    .custom-skill-input-row input {
      flex: 1;
    }

    .btn-add-skill {
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.4);
      color: #389bff;
      padding: 0 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }

    .btn-add-skill:hover {
      background: #007BFF;
      color: #ffffff;
    }

    .suggestions-container {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-top: 6px;
    }

    .suggestions-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      font-weight: 700;
    }

    .suggestion-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cat-label {
      font-size: 11px;
      color: #94a3b8;
      font-weight: 600;
    }

    .pills-cluster {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .skill-pill {
      background: #0e121a;
      border: 1px solid #1e2638;
      color: #cbd5e1;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .skill-pill:hover {
      background: #151b27;
      border-color: #007BFF;
      color: #ffffff;
    }

    .skill-pill.selected {
      background: rgba(0, 123, 255, 0.25);
      border-color: #007BFF;
      color: #389bff;
      font-weight: 700;
    }

    .skill-pill .check {
      color: #10b981;
      font-size: 11px;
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
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #10b981;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 10px;
    }

    .btn-submit {
      flex: 1;
      padding: 13px 22px;
      background: linear-gradient(180deg, #1f8aff 0%, #007BFF 60%, #0066d6 100%);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 12px;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(0, 123, 255, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.3);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-submit:hover:not(:disabled) {
      background: linear-gradient(180deg, #389bff 0%, #0073ef 60%, #005bbd 100%);
      box-shadow: 0 8px 28px rgba(0, 123, 255, 0.65), 0 0 18px rgba(0, 123, 255, 0.4);
      transform: translateY(-2px);
    }

    .btn-cancel {
      padding: 13px 22px;
      background: #0b0f18;
      border: 1px solid #1e283d;
      color: #cbd5e1;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-cancel:hover {
      background: #121927;
      color: #ffffff;
      border-color: rgba(0, 123, 255, 0.5);
      transform: translateY(-1.5px);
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

  selectedSkills = signal<string[]>(['Figma', 'UI/UX']);
  customSkillInput = '';

  skillCategories = [
    {
      name: '💻 Web & Software Development',
      skills: ['Angular', 'TypeScript', 'Python', 'Node.js', 'React', 'SQL', 'HTML & CSS', 'REST API']
    },
    {
      name: '🎨 UI/UX & Graphic Design',
      skills: ['Figma', 'UI/UX', 'Logo Design', 'Photoshop', 'Illustrator', 'Video Editing', 'Flyer & Poster']
    },
    {
      name: '📚 Academic Tutoring & Writing',
      skills: ['Math Tutoring', 'Physics', 'English Translation', 'French Translation', 'Technical Writing']
    },
    {
      name: '🤖 AI & Data Science',
      skills: ['Machine Learning', 'Data Analysis', 'Web Scraping', 'Automation Scripts', 'Pandas']
    }
  ];

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    budget: [0, [Validators.required, Validators.min(1)]],
    deadline: [''],
  });

  get f() {
    return this.form.controls;
  }

  hasSkill(skill: string): boolean {
    return this.selectedSkills().includes(skill);
  }

  toggleSkill(skill: string) {
    if (this.hasSkill(skill)) {
      this.removeSkill(skill);
    } else {
      this.selectedSkills.update((list) => [...list, skill]);
    }
  }

  addCustomSkill() {
    const s = this.customSkillInput.trim();
    if (!s) return;
    if (!this.selectedSkills().includes(s)) {
      this.selectedSkills.update((list) => [...list, s]);
    }
    this.customSkillInput = '';
  }

  removeSkill(skill: string) {
    this.selectedSkills.update((list) => list.filter((s) => s !== skill));
  }

  cancel() {
    this.router.navigate(['/jobs']);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.selectedSkills().length === 0) {
      this.error.set('Please add at least one required skill for the task.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const { title, description, budget, deadline } = this.form.getRawValue();

    this.service
      .create({
        title,
        description,
        budget,
        skills: this.selectedSkills(),
        deadline: deadline || null
      })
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
