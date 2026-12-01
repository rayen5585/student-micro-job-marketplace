import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BookmarkService {
  savedJobIds = signal<number[]>([]);
  savedFreelancerIds = signal<number[]>([]);

  constructor() {
    this.load();
  }

  private getKey(type: 'jobs' | 'freelancers'): string {
    const uid = typeof localStorage !== 'undefined' ? (localStorage.getItem('userId') || 'guest') : 'guest';
    return `microjobs_bookmarks_${type}_${uid}`;
  }

  private load(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const jobs = localStorage.getItem(this.getKey('jobs'));
      if (jobs) this.savedJobIds.set(JSON.parse(jobs));
      const devs = localStorage.getItem(this.getKey('freelancers'));
      if (devs) this.savedFreelancerIds.set(JSON.parse(devs));
    } catch {}
  }

  isJobSaved(jobId: number): boolean {
    return this.savedJobIds().includes(jobId);
  }

  toggleJob(jobId: number): boolean {
    const current = this.savedJobIds();
    const exists = current.includes(jobId);
    const next = exists ? current.filter(id => id !== jobId) : [...current, jobId];
    this.savedJobIds.set(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.getKey('jobs'), JSON.stringify(next));
    }
    return !exists;
  }

  isFreelancerSaved(userId: number): boolean {
    return this.savedFreelancerIds().includes(userId);
  }

  toggleFreelancer(userId: number): boolean {
    const current = this.savedFreelancerIds();
    const exists = current.includes(userId);
    const next = exists ? current.filter(id => id !== userId) : [...current, userId];
    this.savedFreelancerIds.set(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.getKey('freelancers'), JSON.stringify(next));
    }
    return !exists;
  }
}
