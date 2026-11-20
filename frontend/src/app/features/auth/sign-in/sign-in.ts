import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StudentService } from '../../../core/student.service';

declare const google: any;

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css'
})
export class SignIn {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private router = inject(Router);
  message = signal('');
  showPassword = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.studentService.login(email, password).subscribe({
      next: (student) => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('studentId', String(student.id));
          localStorage.setItem('userId', String(student.id));
          localStorage.setItem('userEmail', student.email);
          if (student.name) {
            localStorage.setItem('userName', student.name);
          }
          const role = (student.email === 'rayenkh683@gmail.com') ? 'admin' : student.role;
          if (role) {
            localStorage.setItem('userRole', role);
          }
        }
        // When a user signs up and selects Client or Freelancer, the system automatically
        // recognizes and uses the role selected during registration without asking again.
        const effectiveRole = (student.email === 'rayenkh683@gmail.com') ? 'admin' : student.role;
        if (effectiveRole) {
          this.router.navigate(['/client']);
        } else {
          this.router.navigate(['/role']);
        }
      },
      error: (e) => this.message.set(
        e.status === 401 ? 'Email ou mot de passe incorrect.' : 'Erreur : le serveur ou MySQL (XAMPP) ne répond pas.'
      )
    });
  }

  // Connexion / inscription avec Google
  googleLogin(): void {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: 'TON_CLIENT_ID.apps.googleusercontent.com',
      scope: 'email profile',
      callback: (res: any) => {
        this.studentService.googleLogin(res.access_token).subscribe({
          next: (student) => {
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem('studentId', String(student.id));
              localStorage.setItem('userId', String(student.id));
              localStorage.setItem('userEmail', student.email);
              if (student.name) {
                localStorage.setItem('userName', student.name);
              }
              const role = (student.email === 'rayenkh683@gmail.com') ? 'admin' : student.role;
              if (role) {
                localStorage.setItem('userRole', role);
              }
            }
            const effectiveRole = (student.email === 'rayenkh683@gmail.com') ? 'admin' : student.role;
            if (effectiveRole) {
              this.router.navigate(['/client']);
            } else {
              this.router.navigate(['/role']);
            }
          },
          error: () => this.message.set('Erreur Google : vérifie que le backend et MySQL (XAMPP) sont lancés.')
        });
      }
    });
    client.requestAccessToken();
  }
}
