import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, FormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')?.value === group.get('confirmPassword')?.value
    ? null
    : { mismatch: true };
}

@Component({
  selector: 'app-sign-up',
  imports: [ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.css'
})
export class SignUp implements OnInit {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  error = signal('');
  showPassword = signal(false);
  googleLoading = signal(false);

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const googleError = params.get('google_error');
    if (googleError) {
      this.error.set(`Erreur Google : ${googleError}`);
      return;
    }

    if (params.get('google_auth') === '1' && params.get('token')) {
      const token = params.get('token')!;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('token', token);
      }
      const student = {
        id: Number(params.get('id') || 0),
        email: params.get('email') || '',
        name: params.get('name') || '',
        role: params.get('role') || this.form.controls.role.value || 'client'
      };
      this.finishGoogleAuth(student);
    }
  }

  // Email verification signals
  step = signal<'form' | 'verify'>('form');
  registeredEmail = signal('');
  verificationCodeInput = '';
  isVerifying = signal(false);
  resendSuccess = signal('');

  form = this.fb.nonNullable.group(
    {
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      role: ['client', Validators.required],
    },
    { validators: passwordsMatch }
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { firstName, lastName, email, password, role } = this.form.getRawValue();
    const name = `${firstName} ${lastName}`.trim();
    this.error.set('');

    this.studentService
      .createStudent({
        name,
        email: email.trim().toLowerCase(),
        password,
        role: role as 'client' | 'freelancer',
        skills: [],
        portfolio: ''
      })
      .subscribe({
        next: (created: any) => {
          this.registeredEmail.set(email.trim().toLowerCase());
          if (created.emailSent) {
            this.resendSuccess.set('A 6-digit verification code has been sent to your email inbox!');
          } else {
            this.error.set(`Could not send email from rayenkhammessi69@gmail.com: ${created.emailError || 'SMTP authentication failed. Check Gmail App Password in backend/.env.'}`);
          }
          this.step.set('verify');
        },
        error: (e) => this.error.set(
          e.status === 409 ? 'Cet email est déjà utilisé.' : 'Erreur : vérifie que le backend et MySQL (XAMPP) sont lancés.'
        )
      });
  }

  submitVerification(): void {
    const code = this.verificationCodeInput.trim();
    if (!code || code.length < 4) {
      this.error.set('Please enter the 6-digit code sent to your email.');
      return;
    }

    this.isVerifying.set(true);
    this.error.set('');

    this.studentService.verifyEmail(this.registeredEmail(), code).subscribe({
      next: (res) => {
        this.isVerifying.set(false);
        this.finishGoogleAuth(res);
      },
      error: (err) => {
        this.isVerifying.set(false);
        this.error.set(err.error?.error || 'Invalid verification code. Please try again.');
      }
    });
  }

  resendCode(): void {
    this.error.set('');
    this.resendSuccess.set('');
    this.studentService.resendVerificationCode(this.registeredEmail()).subscribe({
      next: (res) => {
        if (res.emailSent) {
          this.resendSuccess.set(res.message || 'A new 6-digit code has been sent to your email!');
          setTimeout(() => this.resendSuccess.set(''), 4000);
        } else {
          this.error.set(`Could not send email: ${res.emailError || 'SMTP authentication failed. Check Gmail App Password in backend/.env.'}`);
        }
      },
      error: (err) => {
        this.error.set(err.error?.error || 'Failed to resend code');
      }
    });
  }

  setRole(role: 'client' | 'freelancer') {
    this.form.controls.role.setValue(role);
  }

  googleLogin(): void {
    this.error.set('');
    this.launchGoogleOAuth();
  }

  launchGoogleOAuth(): void {
    this.googleLoading.set(true);
    const chosenRole = this.form.controls.role.value || 'client';
    if (typeof window !== 'undefined') {
      window.location.href = `http://localhost:3000/auth/google?source=sign-up&role=${encodeURIComponent(chosenRole)}`;
    }
  }

  private finishGoogleAuth(student: any): void {
    if (typeof localStorage !== 'undefined') {
      if (student.token) {
        localStorage.setItem('token', student.token);
      }
      localStorage.setItem('studentId', String(student.id));
      localStorage.setItem('userId', String(student.id));
      localStorage.setItem('userEmail', student.email);
      if (student.name) {
        localStorage.setItem('userName', student.name);
      }
      const role = (student.email === 'rayenkh683@gmail.com') ? 'admin' : (student.role || this.form.controls.role.value);
      localStorage.setItem('userRole', role);
    }
    const effectiveRole = (student.email === 'rayenkh683@gmail.com') ? 'admin' : (student.role || this.form.controls.role.value);
    if (effectiveRole === 'admin') {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/client']);
    }
  }
}
