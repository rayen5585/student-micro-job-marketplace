import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentRecord {
  id: number;
  jobId: number | null;
  proposalId: number | null;
  payerId: number;
  recipientId: number | null;
  amount: number | string;
  currency: string;
  method: 'card' | 'd17' | 'flouci' | 'sobflous' | 'paypal' | 'escrow';
  status: 'escrowed' | 'released' | 'refunded' | 'pending' | 'failed';
  transactionRef: string;
  payerCardLast4: string | null;
  payerPhone: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentStats {
  totalVolume: string;
  inEscrow: string;
  released: string;
  refunded: string;
  totalCount: number;
}

export interface AdminPaymentsResponse {
  stats: PaymentStats;
  payments: PaymentRecord[];
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/payments';

  private getHeaders() {
    const userId = typeof localStorage !== 'undefined' ? localStorage.getItem('userId') || '1' : '1';
    return { 'x-user-id': userId };
  }

  processPayment(payload: {
    jobId?: number;
    proposalId?: number;
    amount: number;
    method: 'card' | 'd17' | 'flouci' | 'sobflous' | 'paypal';
    recipientId?: number;
    payerCardLast4?: string;
    payerPhone?: string;
    notes?: string;
  }): Observable<{ success: boolean; message: string; payment: PaymentRecord }> {
    return this.http.post<{ success: boolean; message: string; payment: PaymentRecord }>(
      `${this.apiUrl}/pay`,
      payload,
      { headers: this.getHeaders() }
    );
  }

  releaseEscrow(paymentId: number): Observable<{ success: boolean; message: string; payment: PaymentRecord }> {
    return this.http.post<{ success: boolean; message: string; payment: PaymentRecord }>(
      `${this.apiUrl}/${paymentId}/release`,
      {},
      { headers: this.getHeaders() }
    );
  }

  refundPayment(paymentId: number): Observable<{ success: boolean; message: string; payment: PaymentRecord }> {
    return this.http.post<{ success: boolean; message: string; payment: PaymentRecord }>(
      `${this.apiUrl}/${paymentId}/refund`,
      {},
      { headers: this.getHeaders() }
    );
  }

  getMyTransactions(): Observable<PaymentRecord[]> {
    return this.http.get<PaymentRecord[]>(`${this.apiUrl}/my`, { headers: this.getHeaders() });
  }

  getAdminAll(): Observable<AdminPaymentsResponse> {
    return this.http.get<AdminPaymentsResponse>(`${this.apiUrl}/admin/all`, { headers: this.getHeaders() });
  }
}
