import { Injectable, signal } from '@angular/core';

export interface EscrowDispute {
  id: string;
  proposalId: number;
  jobTitle: string;
  openedBy: string;
  openedByRole: 'client' | 'freelancer';
  reason: string;
  amount: number;
  status: 'Open' | 'Resolved' | 'Refunded';
  resolutionNote?: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class DisputeService {
  private readonly STORAGE_KEY = 'microjobs_escrow_disputes';
  disputes = signal<EscrowDispute[]>([]);

  constructor() {
    this.load();
  }

  private load(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        this.disputes.set(JSON.parse(raw));
        return;
      }
    } catch {}
    // Seed one sample resolved dispute for demonstration
    const initial: EscrowDispute[] = [
      {
        id: 'DSP-1042',
        proposalId: 901,
        jobTitle: 'Responsive Portfolio & Contact Form',
        openedBy: 'Client',
        openedByRole: 'client',
        reason: 'Requested minor CSS alignment fix on mobile view before Escrow release.',
        amount: 140,
        status: 'Resolved',
        resolutionNote: 'Freelancer pushed responsive fix; Escrow released cleanly.',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      }
    ];
    this.disputes.set(initial);
    this.save();
  }

  private save(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.disputes()));
    }
  }

  openDispute(payload: {
    proposalId: number;
    jobTitle: string;
    openedBy: string;
    openedByRole: 'client' | 'freelancer';
    reason: string;
    amount: number;
  }): EscrowDispute {
    const newDispute: EscrowDispute = {
      id: 'DSP-' + Math.floor(1000 + Math.random() * 9000),
      ...payload,
      status: 'Open',
      createdAt: new Date().toISOString()
    };
    this.disputes.update(list => [newDispute, ...list]);
    this.save();
    return newDispute;
  }

  resolveDispute(id: string, status: 'Resolved' | 'Refunded', note: string): void {
    this.disputes.update(list =>
      list.map(d => (d.id === id ? { ...d, status, resolutionNote: note } : d))
    );
    this.save();
  }
}
