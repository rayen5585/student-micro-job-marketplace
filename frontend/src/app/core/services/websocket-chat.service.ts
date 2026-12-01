import { Injectable, NgZone, inject, signal } from '@angular/core';
import { Subject } from 'rxjs';

export interface WsChatMessage {
  id: number;
  proposalId: number;
  senderId: number;
  body: string;
  createdAt: string;
  sender?: { id: number; name: string };
}

export interface WsTypingEvent {
  proposalId: number;
  userId: number;
  isTyping: boolean;
}

export interface WsInboxUpdate {
  proposalId: number;
  jobTitle: string;
  lastMessage: string;
  senderName: string;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketChatService {
  private zone = inject(NgZone);

  private socket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 20;
  private reconnectTimer?: ReturnType<typeof setTimeout>;
  private pingTimer?: ReturnType<typeof setInterval>;
  private activeProposalId: number | null = null;
  private currentUserId: number | null = null;

  status = signal<'connected' | 'connecting' | 'disconnected'>('disconnected');

  // Reactive streams
  readonly messages$ = new Subject<WsChatMessage>();
  readonly typing$ = new Subject<WsTypingEvent>();
  readonly inboxUpdate$ = new Subject<WsInboxUpdate>();

  private wsUrl = 'ws://localhost:3000/ws';

  connect(userId?: number): void {
    if (typeof window === 'undefined') return;

    if (userId) {
      this.currentUserId = userId;
    } else {
      const stored = localStorage.getItem('userId') || localStorage.getItem('studentId');
      if (stored) this.currentUserId = Number(stored);
    }

    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      if (this.currentUserId) {
        this.sendRaw({ type: 'auth', userId: this.currentUserId });
      }
      return;
    }

    this.status.set('connecting');

    try {
      this.socket = new WebSocket(this.wsUrl);

      this.socket.onopen = () => {
        this.zone.run(() => {
          this.reconnectAttempts = 0;
          this.status.set('connected');

          if (this.currentUserId) {
            this.sendRaw({ type: 'auth', userId: this.currentUserId });
          }

          if (this.activeProposalId) {
            this.sendRaw({
              type: 'join_proposal',
              proposalId: this.activeProposalId,
              userId: this.currentUserId
            });
          }

          this.startKeepAlive();
        });
      };

      this.socket.onmessage = (event: MessageEvent) => {
        this.zone.run(() => {
          try {
            const data = JSON.parse(event.data);
            this.handleIncoming(data);
          } catch (e) {
            console.warn('WS JSON parse error', e);
          }
        });
      };

      this.socket.onclose = () => {
        this.zone.run(() => {
          this.status.set('disconnected');
          this.stopKeepAlive();
          this.scheduleReconnect();
        });
      };

      this.socket.onerror = () => {
        this.zone.run(() => {
          this.status.set('disconnected');
        });
      };
    } catch (err) {
      console.warn('Failed to construct WebSocket connection:', err);
      this.scheduleReconnect();
    }
  }

  private handleIncoming(data: any): void {
    switch (data.type) {
      case 'new_message':
        if (data.message) {
          this.messages$.next(data.message);
        }
        break;

      case 'typing':
        this.typing$.next({
          proposalId: data.proposalId,
          userId: data.userId,
          isTyping: data.isTyping
        });
        break;

      case 'inbox_update':
        this.inboxUpdate$.next({
          proposalId: data.proposalId,
          jobTitle: data.jobTitle,
          lastMessage: data.lastMessage,
          senderName: data.senderName
        });
        break;

      case 'pong':
        // Heartbeat acknowledged
        break;

      default:
        break;
    }
  }

  joinProposal(proposalId: number, userId?: number): void {
    this.activeProposalId = proposalId;
    if (userId) this.currentUserId = userId;

    if (this.status() !== 'connected') {
      this.connect(userId);
    } else {
      this.sendRaw({
        type: 'join_proposal',
        proposalId,
        userId: this.currentUserId
      });
    }
  }

  leaveProposal(proposalId: number): void {
    if (this.activeProposalId === proposalId) {
      this.activeProposalId = null;
    }
    this.sendRaw({ type: 'leave_proposal', proposalId });
  }

  sendMessage(proposalId: number, senderId: number, body: string): boolean {
    if (this.status() === 'connected') {
      this.sendRaw({
        type: 'send_message',
        proposalId,
        senderId,
        body
      });
      return true;
    }
    return false;
  }

  sendTyping(proposalId: number, userId: number, isTyping: boolean): void {
    if (this.status() === 'connected') {
      this.sendRaw({
        type: 'typing',
        proposalId,
        userId,
        isTyping
      });
    }
  }

  private sendRaw(data: any): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      try {
        this.socket.send(JSON.stringify(data));
      } catch (e) {
        console.warn('Failed to send WS message:', e);
      }
    }
  }

  private startKeepAlive(): void {
    this.stopKeepAlive();
    this.pingTimer = setInterval(() => {
      this.sendRaw({ type: 'ping' });
    }, 20000);
  }

  private stopKeepAlive(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = undefined;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 10000);
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  disconnect(): void {
    this.stopKeepAlive();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.status.set('disconnected');
  }
}
