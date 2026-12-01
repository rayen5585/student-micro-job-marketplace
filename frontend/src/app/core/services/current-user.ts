import { Injectable } from '@angular/core';

export type UserRoleType = 'client' | 'freelancer' | 'admin';

export interface DevUser {
  id: string;
  label: string;
  role: UserRoleType;
}

export const DEV_USERS: DevUser[] = [
  { id: '1', label: 'Client (user 1)', role: 'client' },
  { id: '2', label: 'Freelancer (user 2)', role: 'freelancer' },
  { id: '3', label: 'Freelancer 2 (user 3)', role: 'freelancer' },
  { id: '4', label: 'Admin (user 4)', role: 'admin' },
];

@Injectable({ providedIn: 'root' })
export class CurrentUser {
  get id(): number | null {
    if (typeof localStorage === 'undefined') return null;
    const v = localStorage.getItem('userId') ?? localStorage.getItem('studentId');
    return v ? Number(v) : null;
  }

  get user(): DevUser | undefined {
    const uid = String(this.id);
    return DEV_USERS.find((u) => u.id === uid);
  }

  get email(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('userEmail');
  }

  get role(): UserRoleType | null {
    if (this.email === 'rayenkh683@gmail.com') return 'admin';
    if (typeof localStorage !== 'undefined') {
      const storedRole = localStorage.getItem('userRole') as UserRoleType | null;
      if (storedRole) return storedRole;
    }
    return this.user?.role ?? null;
  }

  get isClient(): boolean {
    return !this.isAdmin && this.role === 'client';
  }

  get isFreelancer(): boolean {
    // True for freelancers or default non-client non-admin users
    return !this.isAdmin && (this.role === 'freelancer' || this.role !== 'client');
  }

  get isAdmin(): boolean {
    return this.email === 'rayenkh683@gmail.com' || this.role === 'admin';
  }

  isOwner(postedBy: number | string | null | undefined): boolean {
    return this.id !== null && postedBy != null && Number(postedBy) === this.id;
  }
}
