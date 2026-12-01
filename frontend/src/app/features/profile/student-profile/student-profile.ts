import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentService, Student } from '../../../core/services/student.service';
import { CurrentUser } from '../../../core/services/current-user';
import { BookmarkService } from '../../../core/services/bookmark.service';
import { AvailabilityService } from '../../../core/services/availability.service';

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
  private route = inject(ActivatedRoute);
  currentUser = inject(CurrentUser);
  bookmarkService = inject(BookmarkService);
  availability = inject(AvailabilityService);

  skillVerified = signal(
    typeof localStorage !== 'undefined' && localStorage.getItem('microjobs_skill_verified') === 'true'
  );
  showQuizModal = signal(false);
  quizAnswers = signal<Record<number, number>>({});
  quizResult = signal<'idle' | 'passed' | 'failed'>('idle');
  referralCopied = signal(false);

  quizQuestions = [
    {
      q: 'In Angular, which signal primitive derives a reactive value automatically?',
      options: ['computed()', 'effect()', 'subscribe()'],
      correct: 0
    },
    {
      q: 'Which HTTP status code indicates a resource was successfully created?',
      options: ['200 OK', '201 Created', '204 No Content'],
      correct: 1
    },
    {
      q: 'What does Escrow protection guarantee on MicroJobs?',
      options: ['Instant credit without work', 'Funds are held safely until client approval', 'Zero password security'],
      correct: 1
    }
  ];

  isOwnProfile = signal(true);
  student = signal<Student | null>(null);
  editStudent = signal<Student | null>(null);
  editMode = signal(false);

  isTargetClient = computed(() => {
    const s = this.student();
    if (s?.role) return s.role === 'client';
    return this.isOwnProfile() ? this.currentUser.isClient : false;
  });

  reputationBadges = computed(() => {
    if (this.isTargetClient()) {
      return [
        { icon: '🛡️', label: 'Verified Campus Client', color: 'blue' },
        { icon: '💳', label: 'Escrow Funded', color: 'green' }
      ];
    }
    const base = [
      { icon: '⚡', label: 'Fast Responder', color: 'blue' },
      { icon: '★', label: 'Top Rated 5.0', color: 'amber' },
      { icon: '✓', label: '100% On-Time', color: 'green' },
      { icon: '🚀', label: 'Rising Talent', color: 'purple' }
    ];
    if (this.skillVerified()) {
      base.unshift({ icon: '🎓', label: 'Skill Quiz Verified', color: 'green' });
    }
    return base;
  });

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

    this.route.paramMap.subscribe(params => {
      const paramId = params.get('id');
      const myId = Number(localStorage.getItem('studentId') || localStorage.getItem('userId'));

      if (!myId && !paramId) {
        this.router.navigate(['/sign-in']);
        return;
      }

      const targetId = paramId ? Number(paramId) : myId;
      const own = !paramId || targetId === myId;
      this.isOwnProfile.set(own);
      this.editMode.set(false);

      if (own) {
        const savedExtra = localStorage.getItem('userExtraProfile');
        if (savedExtra) {
          try {
            this.extra.set(JSON.parse(savedExtra));
          } catch {}
        }
      }

      this.studentService.getStudent(targetId).subscribe({
        next: (data) => {
          const email = own ? (localStorage.getItem('userEmail') || data.email) : data.email;
          const role = (email === 'rayenkh683@gmail.com')
            ? 'admin'
            : (data.role || (own ? localStorage.getItem('userRole') : null) || 'freelancer');
          const isClientRole = role === 'client';
          const enriched: Student = {
            ...data,
            email,
            role: role as any,
            skills: isClientRole
              ? []
              : (data.skills && data.skills.length > 0 ? data.skills : ['Angular', 'TypeScript', 'Node.js', 'Express', 'MySQL'])
          };
          this.student.set(enriched);
        },
        error: () => {
          const storedEmail = own ? (localStorage.getItem('userEmail') || 'student@university.tn') : `student${targetId}@university.tn`;
          const storedName = own
            ? (localStorage.getItem('userName') || 'Student Member')
            : `Student Talent #${targetId}`;
          const storedRole = (storedEmail === 'rayenkh683@gmail.com')
            ? 'admin'
            : (own ? (localStorage.getItem('userRole') || this.currentUser.role || 'freelancer') : 'freelancer');
          const isClientRole = storedRole === 'client';

          this.student.set({
            id: targetId || 1,
            name: storedName,
            email: storedEmail,
            skills: isClientRole ? [] : ['Angular', 'TypeScript', 'Node.js', 'MySQL', 'UI/UX Design'],
            portfolio: 'https://github.com',
            role: storedRole as any,
            createdAt: new Date().toISOString()
          });
        }
      });
    });
  }

  toggleSaveTalent(): void {
    const s = this.student();
    if (s) {
      this.bookmarkService.toggleFreelancer(s.id);
    }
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

  copyReferralLink(): void {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      const id = this.student()?.id || 1;
      navigator.clipboard.writeText(`${window.location.origin}/sign-up?ref=STU-${id}`);
      this.referralCopied.set(true);
      setTimeout(() => this.referralCopied.set(false), 2500);
    }
  }

  openQuiz(): void {
    this.quizAnswers.set({});
    this.quizResult.set('idle');
    this.showQuizModal.set(true);
  }

  selectQuizAnswer(qIndex: number, optIndex: number): void {
    this.quizAnswers.update(map => ({ ...map, [qIndex]: optIndex }));
  }

  submitQuiz(): void {
    const ans = this.quizAnswers();
    const score = this.quizQuestions.filter((q, idx) => ans[idx] === q.correct).length;
    if (score >= 2) {
      this.quizResult.set('passed');
      this.skillVerified.set(true);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('microjobs_skill_verified', 'true');
      }
    } else {
      this.quizResult.set('failed');
    }
  }
}
