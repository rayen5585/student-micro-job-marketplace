import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { freelancerGuard } from './core/guards/freelancer.guard';
import { clientGuard } from './core/guards/client.guard';

export const routes: Routes = [
  // ── 1. First page when opening the site is Sign-In ───────────────────────────
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },

  // ── 2. Authentication & Onboarding (Student 1) ──────────────────────────────
  {
    path: 'sign-in',
    loadComponent: () => import('./features/auth/sign-in/sign-in').then(m => m.SignIn),
  },
  {
    path: 'sign-up',
    loadComponent: () => import('./features/auth/sign-up/sign-up').then(m => m.SignUp),
  },
  {
    // Google OAuth callback — no authGuard, handles token before navigating
    path: 'auth/callback',
    loadComponent: () => import('./features/auth/google-callback/google-callback').then(m => m.GoogleCallback),
  },
  {
    path: 'role',
    canActivate: [authGuard],
    loadComponent: () => import('./features/role/role-choice/role-choice').then(m => m.RoleChoice),
  },

  // ── 3. Application Layout: Opens after login & role selection ───────────────
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/client-layout/client-layout').then(m => m.ClientLayout),
    children: [
      { path: 'client', loadComponent: () => import('./features/home/home').then(m => m.Home) },
      { path: 'home', loadComponent: () => import('./features/home/home').then(m => m.Home) },
      {
        path: 'freelancer',
        pathMatch: 'full',
        redirectTo: 'freelancer/dashboard',
      },
      {
        path: 'freelancer/dashboard',
        canActivate: [freelancerGuard],
        loadComponent: () =>
          import('./features/freelancer/dashboard/freelancer-dashboard').then(m => m.FreelancerDashboard),
      },
      {
        path: 'client/dashboard',
        canActivate: [clientGuard],
        loadComponent: () =>
          import('./features/client/dashboard/client-dashboard').then(m => m.ClientDashboard),
      },
      {
        path: 'jobs',
        loadComponent: () => import('./features/jobs/job-list/job-list').then(m => m.JobList),
      },
      {
        path: 'jobs/new',
        loadComponent: () => import('./features/jobs/job-form/job-form').then(m => m.JobForm),
      },
      {
        path: 'proposals',
        loadChildren: () => import('./features/proposals/proposals.routes').then(m => m.PROPOSAL_ROUTES),
      },
      {
        path: 'search',
        loadComponent: () => import('./features/search/job-search/job-search').then(m => m.JobSearch),
      },
      {
        path: 'messages',
        loadComponent: () => import('./features/messages/messages-inbox').then(m => m.MessagesInbox),
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/student-profile/student-profile').then(m => m.StudentProfile),
      },
      {
        path: 'profile/:id',
        loadComponent: () => import('./features/profile/student-profile/student-profile').then(m => m.StudentProfile),
      },
    ],
  },

  // ── 4. Admin Panel ──────────────────────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./core/layout/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/dashboard/admin-dashboard').then(m => m.AdminDashboard),
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/admin-users').then(m => m.AdminUsers),
      },
      {
        path: 'jobs',
        loadComponent: () => import('./features/admin/jobs/admin-jobs').then(m => m.AdminJobs),
      },
      {
        path: 'proposals',
        loadComponent: () => import('./features/admin/proposals/admin-proposals').then(m => m.AdminProposals),
      },
      {
        path: 'payments',
        loadComponent: () => import('./features/admin/payments/admin-payments').then(m => m.AdminPayments),
      },
      {
        path: 'categories',
        loadComponent: () => import('./features/admin/categories/admin-categories').then(m => m.AdminCategories),
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/admin/reports/admin-reports').then(m => m.AdminReports),
      },
    ],
  },

  // ── 5. Fallback ─────────────────────────────────────────────────────────────
  { path: '**', redirectTo: 'sign-in' },
];
