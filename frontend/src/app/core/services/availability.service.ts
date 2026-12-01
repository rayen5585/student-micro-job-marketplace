import { Injectable, signal } from '@angular/core';

export type AvailabilityStatus = 'available' | 'busy' | 'offline';

@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  status = signal<AvailabilityStatus>('available');

  constructor() {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('microjobs_availability') as AvailabilityStatus | null;
      if (saved === 'available' || saved === 'busy' || saved === 'offline') {
        this.status.set(saved);
      }
    }
  }

  setStatus(next: AvailabilityStatus): void {
    this.status.set(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('microjobs_availability', next);
    }
  }

  label(): string {
    switch (this.status()) {
      case 'available':
        return '🟢 Available Now';
      case 'busy':
        return '🟡 Exam / Busy';
      case 'offline':
        return '🔴 Offline';
    }
  }
}
