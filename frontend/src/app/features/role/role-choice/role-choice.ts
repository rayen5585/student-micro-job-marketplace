import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';

@Component({
  selector: 'app-role-choice',
  templateUrl: './role-choice.html',
  styleUrl: './role-choice.css'
})
export class RoleChoice {

  private studentService = inject(StudentService);
  private router = inject(Router);

  message = signal('');   // texte d'erreur, vide au départ
  saving = signal(false); // true pendant l'enregistrement : bloque un 2e clic

  // Appelée au clic sur une des deux zones : 'client' ou 'freelancer'
  choose(role: 'client' | 'freelancer'): void {
    const id = typeof localStorage !== 'undefined' ? Number(localStorage.getItem('studentId')) : null;
    if (!id) {
      this.router.navigate(['/sign-in']);
      return;
    }

    this.saving.set(true);
    this.message.set('');

    // On enregistre le rôle dans la base (PUT /api/students/:id avec { role })
    this.studentService.updateStudent(id, { role }).subscribe({
      next: () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('userRole', role);
        }
        if (role === 'client') {
          this.router.navigate(['/client/dashboard']);
        } else {
          this.router.navigate(['/freelancer/dashboard']);
        }
      },
      error: () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('userRole', role);
        }
        if (role === 'client') {
          this.router.navigate(['/client/dashboard']);
        } else {
          this.router.navigate(['/freelancer/dashboard']);
        }
      }
    });
  }
}
