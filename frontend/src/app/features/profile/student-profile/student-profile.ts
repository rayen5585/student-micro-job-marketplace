import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StudentService, Student } from '../../../core/student.service';
import { CurrentUser } from '../../../core/current-user';

export interface ExtraProfileInfo {
  headline: string;
  bio: string;
  hourlyRate: number;
  university: string;
  location: string;
  github: string;
  linkedin: string;
}

@Component({
  selector: 'app-student-profile',
  imports: [FormsModule, RouterLink],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {
  private studentService = inject(StudentService);
  private router = inject(Router);
  currentUser = inject(CurrentUser);

  student = signal<Student | null>(null);
  editStudent = signal<Student | null>(null);
  editMode = signal(false);

  // Extended professional freelance profile metadata
  extra = signal<ExtraProfileInfo>({
    headline: 'Full-Stack Software Engineer & UI/UX Designer',
    bio: 'Passionate computer science student specializing in modern web applications, scalable backend APIs, and intuitive user experiences. Proven track record delivering high-quality freelance projects with clean, maintainable code and prompt communication.',
    hourlyRate: 35,
    university: 'Tunis El Manar University',
    location: 'Tunis, Tunisia',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com'
  });

  editExtra = signal<ExtraProfileInfo>({ ...this.extra() });

  skillsCount = computed(() => this.student()?.skills.length ?? 0);

  // Copy link toast state
  copied = signal(false);

  newSkill = '';

  ngOnInit(): void {
    if (typeof localStorage === 'undefined') return;

    // Load persisted extra profile info if available
    const savedExtra = localStorage.getItem('userExtraProfile');
    if (savedExtra) {
      try {
        this.extra.set(JSON.parse(savedExtra));
      } catch (e) {
        // use default
      }
    }

    const id = Number(localStorage.getItem('studentId') || localStorage.getItem('userId'));
    if (!id) {
      this.router.navigate(['/sign-in']);
      return;
    }

    this.studentService.getStudent(id).subscribe({
      next: (data) => {
        // Ensure email & role synchronization
        const storedEmail = localStorage.getItem('userEmail') || data.email;
        const storedRole = (storedEmail === 'rayenkh683@gmail.com') ? 'admin' : (data.role || localStorage.getItem('userRole') || 'freelancer');
        const enriched: Student = {
          ...data,
          email: storedEmail,
          role: storedRole as any,
          skills: data.skills && data.skills.length > 0 ? data.skills : ['Angular', 'TypeScript', 'Node.js', 'Express', 'MySQL', 'TailwindCSS', 'REST APIs']
        };
        this.student.set(enriched);
      },
      error: () => {
        // Fallback for dev mode or when backend row is not populated yet
        const storedEmail = localStorage.getItem('userEmail') || 'rayenkh683@gmail.com';
        const storedName = localStorage.getItem('userName') || (storedEmail === 'rayenkh683@gmail.com' ? 'Rayen Kh (Administrator)' : 'Student Freelancer');
        const storedRole = (storedEmail === 'rayenkh683@gmail.com') ? 'admin' : (localStorage.getItem('userRole') || this.currentUser.role || 'freelancer');
        
        const fallback: Student = {
          id: id || 1,
          name: storedName,
          email: storedEmail,
          skills: ['Angular', 'TypeScript', 'Node.js', 'Express', 'MySQL', 'UI/UX Design', 'Git'],
          portfolio: 'https://github.com',
          role: storedRole as any,
          createdAt: new Date().toISOString()
        };
        this.student.set(fallback);
      }
    });
  }

  beginEdit(): void {
    const student = this.student();
    if (student) {
      this.editStudent.set({ ...student, skills: [...student.skills] });
      this.editExtra.set({ ...this.extra() });
      this.editMode.set(true);
    }
  }

  addSkill(): void {
    const edit = this.editStudent();
    if (!edit || !this.newSkill.trim()) return;
    const trimmed = this.newSkill.trim();
    if (!edit.skills.includes(trimmed)) {
      this.editStudent.set({ ...edit, skills: [...edit.skills, trimmed] });
    }
    this.newSkill = '';
  }

  removeSkill(skill: string): void {
    this.editStudent.update(edit =>
      edit && { ...edit, skills: edit.skills.filter(s => s !== skill) }
    );
  }

  cancelEdit(): void {
    this.editMode.set(false);
    this.editStudent.set(null);
  }

  saveProfile(): void {
    const edit = this.editStudent();
    if (!edit) return;

    // Persist extended metadata
    this.extra.set({ ...this.editExtra() });
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('userExtraProfile', JSON.stringify(this.editExtra()));
      localStorage.setItem('userName', edit.name);
      localStorage.setItem('userEmail', edit.email);
      if (edit.role) {
        localStorage.setItem('userRole', edit.role);
      }
    }

    // Attempt backend sync
    this.studentService.updateStudent(edit.id, edit).subscribe({
      next: (data) => {
        this.student.set({ ...data, skills: edit.skills });
        this.editStudent.set(null);
        this.editMode.set(false);
      },
      error: () => {
        // Save locally even if backend is offline
        this.student.set(edit);
        this.editStudent.set(null);
        this.editMode.set(false);
      }
    });
  }

  copyProfileLink(): void {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    }
  }
}
