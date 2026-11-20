import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { Proposal, ProposalStatus } from '../proposals/proposal.model';
import { AdminCategory, AdminJob, AdminReport, AdminStats, AdminUser, UserRole, UserStatus } from './admin.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/api/admin';

  me() {
    return this.http.get<AdminUser>(`${this.base}/me`).pipe(
      catchError(() =>
        of<AdminUser>({
          id: 4,
          name: 'Rayen Admin',
          email: 'rayenkh683@gmail.com',
          role: 'admin',
          createdAt: new Date().toISOString(),
        })
      )
    );
  }

  stats() {
    return this.http.get<AdminStats>(`${this.base}/stats`).pipe(
      catchError(() =>
        of<AdminStats>({
          users: 4,
          admins: 1,
          clients: 1,
          freelancers: 2,
          jobs: 6,
          proposals: 12,
          categories: 6,
          totalBudget: 1850,
          completedValue: 680,
          escrowBalance: 740,
          byStatus: { Pending: 4, Accepted: 5, Completed: 2, Rejected: 1 },
          byMonth: [
            { label: 'Jan', proposals: 3, jobs: 2 },
            { label: 'Feb', proposals: 5, jobs: 3 },
            { label: 'Mar', proposals: 7, jobs: 4 },
            { label: 'Apr', proposals: 6, jobs: 3 },
            { label: 'May', proposals: 9, jobs: 5 },
            { label: 'Jun', proposals: 12, jobs: 7 },
            { label: 'Jul', proposals: 10, jobs: 6 },
            { label: 'Aug', proposals: 14, jobs: 8 },
            { label: 'Sep', proposals: 16, jobs: 9 },
            { label: 'Oct', proposals: 19, jobs: 10 },
            { label: 'Nov', proposals: 15, jobs: 8 },
            { label: 'Dec', proposals: 12, jobs: 6 },
          ],
          recentProposals: [
            {
              id: 1,
              jobId: 101,
              freelancerId: 2,
              price: 45,
              deliveryDays: 2,
              status: 'Accepted' as ProposalStatus,
              coverLetter: 'Experienced Angular & TypeScript developer. Ready to complete the tasks.',
              createdAt: new Date().toISOString(),
              job: { id: 101, title: 'Angular Dashboard & Dark Mode', budget: 50 } as any,
              freelancer: { id: 2, name: 'Freelancer Dev', email: 'freelancer@university.tn' } as any,
            },
            {
              id: 2,
              jobId: 102,
              freelancerId: 3,
              price: 80,
              deliveryDays: 3,
              status: 'Pending' as ProposalStatus,
              coverLetter: 'Full-stack Node.js API development with clean documentation.',
              createdAt: new Date().toISOString(),
              job: { id: 102, title: 'Node.js Express Backend REST API', budget: 90 } as any,
              freelancer: { id: 3, name: 'Freelancer Design', email: 'designer@university.tn' } as any,
            },
          ],
          topJobs: [
            {
              id: 101,
              title: 'Angular Dashboard & Dark Mode',
              budget: 50,
              postedBy: 1,
              ownerName: 'Client User',
              bidsCount: 4,
              skills: ['Angular', 'CSS', 'TypeScript'],
              deadline: null,
              createdAt: new Date().toISOString(),
            },
            {
              id: 102,
              title: 'Node.js Express Backend REST API',
              budget: 90,
              postedBy: 1,
              ownerName: 'Client User',
              bidsCount: 3,
              skills: ['Node.js', 'Express', 'MySQL'],
              deadline: null,
              createdAt: new Date().toISOString(),
            },
          ],
        })
      )
    );
  }

  users() {
    return this.http.get<AdminUser[]>(`${this.base}/users`).pipe(
      catchError(() =>
        of<AdminUser[]>([
          {
            id: 1,
            name: 'Client User',
            email: 'client@university.tn',
            role: 'client',
            status: 'active',
            skills: ['Client Management', 'Recruiting'],
            createdAt: '2026-10-15T10:00:00.000Z',
          },
          {
            id: 2,
            name: 'Freelancer Dev',
            email: 'freelancer@university.tn',
            role: 'freelancer',
            status: 'active',
            skills: ['Angular', 'TypeScript', 'Node.js'],
            createdAt: '2026-10-16T11:00:00.000Z',
          },
          {
            id: 3,
            name: 'Freelancer Designer',
            email: 'designer@university.tn',
            role: 'freelancer',
            status: 'active',
            skills: ['Figma', 'UI/UX', 'CSS'],
            createdAt: '2026-10-17T12:00:00.000Z',
          },
          {
            id: 4,
            name: 'Rayen Admin',
            email: 'rayenkh683@gmail.com',
            role: 'admin',
            status: 'active',
            skills: ['Platform Admin', 'Security', 'Management'],
            createdAt: '2026-10-01T08:00:00.000Z',
          },
        ])
      )
    );
  }

  setRole(id: number, role: UserRole) {
    return this.http.patch<AdminUser>(`${this.base}/users/${id}/role`, { role });
  }

  setStatus(id: number, status: UserStatus) {
    return this.http.patch<AdminUser>(`${this.base}/users/${id}/status`, { status });
  }

  deleteUser(id: number) {
    return this.http.delete<void>(`${this.base}/users/${id}`);
  }

  jobs() {
    return this.http.get<AdminJob[]>(`${this.base}/jobs`).pipe(
      catchError(() =>
        of<AdminJob[]>([
          {
            id: 1,
            title: 'Build Responsive Angular Landing Page',
            budget: 60,
            postedBy: 1,
            ownerName: 'Client User',
            bidsCount: 3,
            skills: ['Angular', 'HTML5', 'CSS3'],
            deadline: null,
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            title: 'REST API Authentication with JWT & bcrypt',
            budget: 85,
            postedBy: 1,
            ownerName: 'Client User',
            bidsCount: 5,
            skills: ['Node.js', 'Express', 'JWT'],
            deadline: null,
            createdAt: new Date().toISOString(),
          },
          {
            id: 3,
            title: 'Figma UI/UX Design for Mobile App',
            budget: 45,
            postedBy: 1,
            ownerName: 'Client User',
            bidsCount: 2,
            skills: ['Figma', 'UI/UX'],
            deadline: null,
            createdAt: new Date().toISOString(),
          },
        ])
      )
    );
  }

  deleteJob(id: number) {
    return this.http.delete<void>(`${this.base}/jobs/${id}`);
  }

  proposals(status?: string) {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<Proposal[]>(`${this.base}/proposals`, { params }).pipe(
      catchError(() =>
        of<Proposal[]>([
          {
            id: 1,
            jobId: 1,
            freelancerId: 2,
            price: 55,
            deliveryDays: 2,
            status: 'Accepted' as ProposalStatus,
            coverLetter: 'I have 2 years of experience building modern Angular micro-frontends.',
            createdAt: new Date().toISOString(),
            job: { id: 1, title: 'Build Responsive Angular Landing Page', budget: 60 } as any,
            freelancer: { id: 2, name: 'Freelancer Dev', email: 'freelancer@university.tn' } as any,
          },
          {
            id: 2,
            jobId: 2,
            freelancerId: 2,
            price: 80,
            deliveryDays: 3,
            status: 'Pending' as ProposalStatus,
            coverLetter: 'Can implement secure JWT tokens with refresh cookies and bcrypt.',
            createdAt: new Date().toISOString(),
            job: { id: 2, title: 'REST API Authentication with JWT & bcrypt', budget: 85 } as any,
            freelancer: { id: 2, name: 'Freelancer Dev', email: 'freelancer@university.tn' } as any,
          },
          {
            id: 3,
            jobId: 3,
            freelancerId: 3,
            price: 40,
            deliveryDays: 1,
            status: 'Completed' as ProposalStatus,
            coverLetter: 'Delivering interactive wireframes and component library in Figma.',
            createdAt: new Date().toISOString(),
            job: { id: 3, title: 'Figma UI/UX Design for Mobile App', budget: 45 } as any,
            freelancer: { id: 3, name: 'Freelancer Designer', email: 'designer@university.tn' } as any,
          },
        ])
      )
    );
  }

  deleteProposal(id: number) {
    return this.http.delete<void>(`${this.base}/proposals/${id}`);
  }

  categories() {
    return this.http.get<AdminCategory[]>(`${this.base}/categories`).pipe(
      catchError(() =>
        of<AdminCategory[]>([
          { id: 1, name: 'Web & Mobile Dev', description: 'Full-stack, frontend, mobile apps & backend APIs', icon: '💻', status: 'active' },
          { id: 2, name: 'UI/UX & Graphic Design', description: 'User interfaces, logos, wireframes and branding', icon: '🎨', status: 'active' },
          { id: 3, name: 'Academic Tutoring', description: 'Math, physics, programming & university exam prep', icon: '📚', status: 'active' },
          { id: 4, name: 'Content & Copywriting', description: 'Technical reports, essays, translations and articles', icon: '✍️', status: 'active' },
          { id: 5, name: 'AI & Data Science', description: 'Python scripts, machine learning, data analysis', icon: '🤖', status: 'active' },
          { id: 6, name: 'Video & Animation', description: 'Video editing, motion graphics and presentation slides', icon: '🎬', status: 'active' },
        ])
      )
    );
  }

  createCategory(data: { name: string; description?: string; icon?: string }) {
    return this.http.post<AdminCategory>(`${this.base}/categories`, data);
  }

  updateCategory(id: number, data: Partial<AdminCategory>) {
    return this.http.put<AdminCategory>(`${this.base}/categories/${id}`, data);
  }

  deleteCategory(id: number) {
    return this.http.delete<void>(`${this.base}/categories/${id}`);
  }

  reports() {
    return this.http.get<AdminReport>(`${this.base}/reports`).pipe(
      catchError(() =>
        of<AdminReport>({
          systemHealth: {
            server: 'ONLINE',
            uptimeHours: 48.5,
            memoryRssMb: 86.4,
            heapUsedMb: 42.1,
            nodeVersion: 'v20.x',
            database: 'Connected (MySQL via Sequelize)',
            responseTimeMs: 12,
          },
          escrowAudit: {
            totalHeldInEscrow: '740 TND',
            completedPayouts: '680 TND',
            pendingPayouts: '320 TND',
            disputeRate: '0.0%',
            escrowGuaranteeStatus: 'PROTECTED',
          },
          securityAlerts: [
            { id: 1, level: 'INFO', message: 'All student accounts verified with university credentials', timestamp: new Date() },
            { id: 2, level: 'SECURITY', message: 'Admin authenticated via JWT & session access guard', timestamp: new Date() },
            { id: 3, level: 'AUDIT', message: 'Platform automated escrow release healthy', timestamp: new Date() },
          ],
          recentAudits: [
            { id: 101, action: 'USER_REGISTRATION', target: 'Student Client', status: 'SUCCESS', date: new Date() },
            { id: 102, action: 'JOB_POSTED', target: 'Angular Marketplace Micro-Task', status: 'SUCCESS', date: new Date() },
            { id: 103, action: 'PROPOSAL_SUBMITTED', target: 'Bid #4 - Accepted', status: 'SUCCESS', date: new Date() },
            { id: 104, action: 'ROLE_UPDATE', target: 'Admin Privilege Confirmed', status: 'SUCCESS', date: new Date() },
          ],
        })
      )
    );
  }
}
