import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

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
    path: 'role',
    canActivate: [authGuard],
    loadComponent: () => import('./features/role/role-choice/role-choice').then(m => m.RoleChoice),
  },

  // ── 3. Client Layout: Opens after login & role selection ───────────────────
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/client-layout/client-layout').then(m => m.ClientLayout),
    children: [
      { path: 'client', loadComponent: () => import('./features/home/home').then(m => m.Home) },
      { path: 'home', loadComponent: () => import('./features/home/home').then(m => m.Home) },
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
        path: 'profile',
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
    ],
  },

  // ── 5. Fallback ─────────────────────────────────────────────────────────────
  { path: '**', redirectTo: 'sign-in' },
];
