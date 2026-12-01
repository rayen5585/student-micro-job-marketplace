import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css'
})
export class SignIn implements OnInit {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  message = signal('');
  showPassword = signal(false);
  googleLoading = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  ngOnInit(): void {
    const googleError = this.route.snapshot.queryParamMap.get('google_error');
    if (googleError) {
      this.message.set(`Google Sign-In error: ${googleError}`);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.message.set('');
    this.studentService.login(email, password).subscribe({
      next: (student) => {
        this.persistUser(student);
        this.navigateAfterLogin(student);
      },
      error: (e) => {
        if (e.status === 401) {
          this.message.set('Email ou mot de passe incorrect.');
        } else if (e.status === 403) {
          this.message.set(e.error?.error || 'Veuillez vérifier votre adresse email avant de vous connecter.');
        } else {
          this.message.set('Erreur : le serveur ou MySQL (XAMPP) ne répond pas.');
        }
      }
    });
  }

  // Connexion / inscription avec Google Auth Platform (Real OAuth 2.0)
  googleLogin(): void {
    this.message.set('');
    this.launchGoogleOAuth();
  }

  launchGoogleOAuth(): void {
    this.googleLoading.set(true);
    if (typeof window !== 'undefined') {
      window.location.href = 'http://localhost:3000/auth/google?source=sign-in';
    }
  }

  private persistUser(student: any): void {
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
      const role = (student.email === 'rayenkh683@gmail.com') ? 'admin' : (student.role || 'freelancer');
      localStorage.setItem('userRole', role);
    }
  }

  private navigateAfterLogin(student: any): void {
    const effectiveRole = (student.email === 'rayenkh683@gmail.com') ? 'admin' : (student.role || 'freelancer');
    if (effectiveRole === 'admin') {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/client']);
    }
  }
}
