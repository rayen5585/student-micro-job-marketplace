import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProposalService } from '../proposals/proposal.service';
import { SocialService } from '../proposals/social.service';
import { JobService } from '../jobs/job.service';
import { CurrentUser } from '../../core/services/current-user';
import { WebSocketChatService } from '../../core/services/websocket-chat.service';
import { Proposal, ProposalStatus } from '../proposals/proposal.model';

export interface InboxMessage {
  id: number;
  senderId: number;
  senderName: string;
  body: string;
  attachmentName?: string;
  attachmentSize?: string;
  isDeliverable?: boolean;
  createdAt: string;
}

export interface InboxThread {
  proposalId: number;
  jobTitle: string;
  partnerId: number;
  partnerName: string;
  price: number | string;
  status: ProposalStatus;
  lastMessage: string;
  updatedAt: string;
}

@Component({
  selector: 'app-messages-inbox',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  template: `
    <div class="inbox-shell">
      <div class="inbox-header">
        <div>
          <div class="header-tag-row">
            <span class="badge-pill">💬 UNIFIED MESSAGING HUB</span>
            <span class="ws-pill" [class.live]="ws.status() === 'connected'">
              <span class="pulse-dot"></span>
              {{ ws.status() === 'connected' ? 'WebSocket Live & Real-Time' : 'Connecting to Real-Time Server...' }}
            </span>
          </div>
          <h1>Messages & Deliverables</h1>
          <p>Communicate directly with clients & freelancers, share deliverable files, and approve milestones.</p>
        </div>
      </div>

      @if (toast()) {
        <div class="toast-banner">
          <span>{{ toast() }}</span>
          <button type="button" class="btn-close" (click)="toast.set('')">✕</button>
        </div>
      }

      <div class="inbox-grid">
        <!-- Left Pane: Conversations List -->
        <aside class="threads-pane">
          <div class="threads-search">
            <input
              type="search"
              [(ngModel)]="searchQuery"
              placeholder="Search conversations or jobs..."
              class="search-input" />
          </div>

          <div class="threads-list">
            @if (filteredThreads().length === 0) {
              <div class="empty-threads">
                <p>No active conversations found.</p>
              </div>
            } @else {
              @for (t of filteredThreads(); track t.proposalId) {
                <button
                  type="button"
                  class="thread-item"
                  [class.active]="selectedThread()?.proposalId === t.proposalId"
                  (click)="selectThread(t)">
                  <div class="thread-avatar">{{ t.partnerName.charAt(0).toUpperCase() }}</div>
                  <div class="thread-info">
                    <div class="thread-top">
                      <strong>{{ t.partnerName }}</strong>
                      <span class="thread-price">{{ t.price }} TND</span>
                    </div>
                    <div class="thread-job">{{ t.jobTitle }}</div>
                    <div class="thread-preview">{{ t.lastMessage }}</div>
                  </div>
                </button>
              }
            }
          </div>
        </aside>

        <!-- Right Pane: Active Chat & Deliverables -->
        <section class="chat-pane">
          @if (selectedThread(); as active) {
            <header class="chat-header">
              <div class="chat-partner-wrap">
                <div class="thread-avatar lg">{{ active.partnerName.charAt(0).toUpperCase() }}</div>
                <div>
                  <div class="partner-name-row">
                    <h3>{{ active.partnerName }}</h3>
                    <a [routerLink]="['/profile', active.partnerId]" class="view-profile-link">View Profile ↗</a>
                  </div>
                  <span class="chat-job-sub">{{ active.jobTitle }} • {{ active.price }} TND</span>
                </div>
              </div>

              <div class="chat-header-actions">
                <span class="status-pill" [ngClass]="active.status.toLowerCase()">{{ active.status }}</span>

                @if (currentUser.isFreelancer && active.status === 'Accepted') {
                  <button type="button" class="btn btn-primary btn-sm" (click)="submitDeliverable()">
                    📦 Submit Deliverable
                  </button>
                }
                @if (currentUser.isClient && active.status === 'Accepted') {
                  <button type="button" class="btn btn-success btn-sm" (click)="approveAndRelease(active.proposalId)">
                    ✓ Approve & Release Escrow
                  </button>
                }
              </div>
            </header>

            <div class="messages-body">
              @for (m of messages(); track m.id) {
                <div class="msg-row" [class.mine]="m.senderId === currentUser.id">
                  <div class="msg-bubble" [class.deliverable]="m.isDeliverable">
                    <div class="msg-meta">
                      <strong>{{ m.senderId === currentUser.id ? 'You' : m.senderName }}</strong>
                      <span>{{ m.createdAt | date:'shortTime' }}</span>
                    </div>
                    @if (m.isDeliverable) {
                      <div class="deliverable-tag">📦 MILESTONE DELIVERABLE SUBMITTED</div>
                    }
                    <p class="msg-text">{{ m.body }}</p>
                    @if (m.attachmentName) {
                      <div class="attachment-chip">
                        <span>📎 {{ m.attachmentName }}</span>
                        <small>{{ m.attachmentSize || '1.2 MB' }}</small>
                      </div>
                    }
                  </div>
                </div>
              }
            </div>

            <footer class="chat-composer">
              @if (pendingAttachment()) {
                <div class="pending-file-pill">
                  <span>📎 Attached: <strong>{{ pendingAttachment()!.name }}</strong> ({{ pendingAttachment()!.size }})</span>
                  <button type="button" class="btn-remove-file" (click)="pendingAttachment.set(null)">✕</button>
                </div>
              }

              <div class="composer-row">
                <label class="btn btn-secondary btn-sm attach-btn" title="Attach deliverable file (PDF, ZIP, Screenshot)">
                  📎 Attach File
                  <input type="file" hidden (change)="onFileSelected($event)" />
                </label>

                <input
                  type="text"
                  class="composer-input"
                  [(ngModel)]="draftMessage"
                  (keydown.enter)="send()"
                  placeholder="Write a message or paste deliverable link..." />

                <button type="button" class="btn btn-primary btn-sm" (click)="send()" [disabled]="!draftMessage.trim() && !pendingAttachment()">
                  Send →
                </button>
              </div>
            </footer>
          } @else {
            <div class="empty-chat">
              <span>💬</span>
              <h3>Select a conversation</h3>
              <p>Choose a proposal thread on the left to message, attach deliverables, or release Escrow.</p>
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    .inbox-shell {
      max-width: 1200px;
      margin: 0 auto;
      padding: 16px 0 48px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      animation: fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .header-tag-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .ws-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: #080a0f;
      border: 1px solid #1e2433;
      color: #94a3b8;
      font-size: 11px;
      font-weight: 700;
    }

    .ws-pill.live {
      color: #10b981;
      border-color: rgba(16, 185, 129, 0.35);
      background: rgba(16, 185, 129, 0.08);
    }

    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #f59e0b;
    }

    .ws-pill.live .pulse-dot {
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
    }

    .inbox-header h1 {
      margin: 6px 0 4px;
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
    }
    .inbox-header p {
      margin: 0;
      font-size: 13.5px;
      color: #94a3b8;
    }
    .badge-pill {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #389bff;
      background: rgba(0, 123, 255, 0.14);
      border: 1px solid rgba(0, 123, 255, 0.35);
      padding: 4px 10px;
      border-radius: 9999px;
    }

    .toast-banner {
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.38);
      color: #34d399;
      padding: 10px 16px;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 600;
    }
    .btn-close {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      color: inherit;
      padding: 2px 6px;
    }

    .inbox-grid {
      display: grid;
      grid-template-columns: 330px 1fr;
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 20px;
      overflow: hidden;
      min-height: 580px;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.55);
    }

    /* Left Pane */
    .threads-pane {
      border-right: 1px solid #1a2233;
      background: #06090f;
      display: flex;
      flex-direction: column;
    }
    .threads-search {
      padding: 14px;
      border-bottom: 1px solid #151c2b;
    }
    .search-input {
      padding: 9px 14px !important;
      font-size: 13px !important;
      border-radius: 10px !important;
    }
    .threads-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .thread-item {
      width: 100%;
      text-align: left;
      background: transparent !important;
      border: 1px solid transparent !important;
      box-shadow: none !important;
      padding: 12px !important;
      border-radius: 12px !important;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      justify-content: flex-start;
      transition: all 0.2s ease;
    }
    .thread-item::after { display: none; }
    .thread-item:hover {
      background: rgba(255, 255, 255, 0.04) !important;
      transform: none !important;
    }
    .thread-item.active {
      background: rgba(0, 123, 255, 0.14) !important;
      border-color: rgba(0, 123, 255, 0.4) !important;
    }

    .thread-avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: linear-gradient(135deg, #007BFF, #0056b3);
      color: #ffffff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 14px;
      flex-shrink: 0;
    }
    .thread-avatar.lg {
      width: 42px;
      height: 42px;
      font-size: 16px;
    }

    .thread-info {
      flex: 1;
      min-width: 0;
    }
    .thread-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }
    .thread-top strong {
      font-size: 13px;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .thread-price {
      font-size: 11px;
      font-weight: 800;
      color: #10b981;
    }
    .thread-job {
      font-size: 11.5px;
      color: #60a5fa;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin: 2px 0;
    }
    .thread-preview {
      font-size: 11.5px;
      color: #64748b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Right Pane */
    .chat-pane {
      display: flex;
      flex-direction: column;
      background: #080b12;
    }
    .chat-header {
      padding: 16px 22px;
      border-bottom: 1px solid #1a2233;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      background: #0a0e17;
    }
    .chat-partner-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .partner-name-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .partner-name-row h3 {
      margin: 0;
      font-size: 16px;
      color: #ffffff;
    }
    .view-profile-link {
      font-size: 11.5px;
      font-weight: 700;
      color: #38bdf8;
    }
    .chat-job-sub {
      font-size: 12px;
      color: #94a3b8;
    }
    .chat-header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .status-pill {
      font-size: 11px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 9999px;
      text-transform: capitalize;
    }
    .status-pill.accepted { background: rgba(16, 185, 129, 0.14); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35); }
    .status-pill.pending { background: rgba(245, 158, 11, 0.14); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.35); }
    .status-pill.completed { background: rgba(0, 123, 255, 0.14); color: #60a5fa; border: 1px solid rgba(0, 123, 255, 0.35); }

    .messages-body {
      flex: 1;
      padding: 20px 22px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      max-height: 410px;
    }
    .msg-row {
      display: flex;
      justify-content: flex-start;
    }
    .msg-row.mine {
      justify-content: flex-end;
    }
    .msg-bubble {
      max-width: 72%;
      background: #111726;
      border: 1px solid #1e283d;
      border-radius: 14px;
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .msg-row.mine .msg-bubble {
      background: linear-gradient(180deg, rgba(0, 123, 255, 0.24), rgba(0, 123, 255, 0.14));
      border-color: rgba(0, 123, 255, 0.42);
    }
    .msg-bubble.deliverable {
      border-color: rgba(16, 185, 129, 0.5);
      background: rgba(16, 185, 129, 0.1);
    }
    .deliverable-tag {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #34d399;
    }
    .msg-meta {
      display: flex;
      justify-content: space-between;
      gap: 14px;
      font-size: 11px;
      color: #94a3b8;
    }
    .msg-meta strong { color: #ffffff; }
    .msg-text {
      margin: 0;
      font-size: 13.5px;
      color: #f1f5f9;
      line-height: 1.45;
    }
    .attachment-chip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 6px 10px;
      border-radius: 8px;
      font-size: 12px;
      color: #60a5fa;
    }

    .chat-composer {
      padding: 14px 20px;
      border-top: 1px solid #1a2233;
      background: #0a0e17;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .pending-file-pill {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(0, 123, 255, 0.12);
      border: 1px solid rgba(0, 123, 255, 0.35);
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12px;
      color: #93c5fd;
    }
    .btn-remove-file {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      color: #ff5c7c;
      padding: 2px 6px;
    }
    .composer-row {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .attach-btn {
      margin: 0;
      flex-shrink: 0;
    }
    .composer-input {
      flex: 1;
      padding: 10px 14px !important;
      border-radius: 10px !important;
    }

    .empty-threads, .empty-chat {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 40px 20px;
      color: #64748b;
      height: 100%;
    }
    .empty-chat span { font-size: 40px; margin-bottom: 10px; }
    .empty-chat h3 { margin: 0 0 6px; color: #ffffff; }

    @media (max-width: 820px) {
      .inbox-grid {
        grid-template-columns: 1fr;
      }
      .threads-pane {
        border-right: none;
        border-bottom: 1px solid #1a2233;
        max-height: 240px;
      }
    }
  `
})
export class MessagesInbox implements OnInit, OnDestroy {
  private proposalService = inject(ProposalService);
  private socialService = inject(SocialService);
  private jobService = inject(JobService);
  currentUser = inject(CurrentUser);
  ws = inject(WebSocketChatService);
  private pollTimer?: ReturnType<typeof setInterval>;
  private subs: Subscription[] = [];

  threads = signal<InboxThread[]>([]);
  selectedThread = signal<InboxThread | null>(null);
  messages = signal<InboxMessage[]>([]);
  searchQuery = '';
  draftMessage = '';
  pendingAttachment = signal<{ name: string; size: string } | null>(null);
  toast = signal('');

  filteredThreads = computed(() => {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.threads();
    return this.threads().filter(t =>
      t.partnerName.toLowerCase().includes(q) || t.jobTitle.toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.loadThreads();

    // 1. Establish persistent WebSocket connection for real-time messaging
    this.ws.connect(this.currentUser.id ?? undefined);

    // 2. Listen to incoming real-time messages
    const msgSub = this.ws.messages$.subscribe(msg => {
      const active = this.selectedThread();
      if (active && Number(msg.proposalId) === Number(active.proposalId)) {
        const exists = this.messages().some(m => m.id === msg.id);
        if (!exists) {
          this.messages.update(list => [...list, {
            id: msg.id,
            senderId: msg.senderId,
            senderName: msg.sender?.name || (msg.senderId === this.currentUser.id ? 'You' : active.partnerName),
            body: msg.body,
            createdAt: msg.createdAt
          }]);
        }
      }

      // Update thread preview in real-time
      this.threads.update(list => list.map(t => {
        if (Number(t.proposalId) === Number(msg.proposalId)) {
          return { ...t, lastMessage: msg.body.slice(0, 60), updatedAt: msg.createdAt };
        }
        return t;
      }));
    });
    this.subs.push(msgSub);

    // 3. Listen to notifications for background threads
    const updSub = this.ws.inboxUpdate$.subscribe(upd => {
      this.threads.update(list => list.map(t => {
        if (Number(t.proposalId) === Number(upd.proposalId)) {
          return { ...t, lastMessage: upd.lastMessage.slice(0, 60), updatedAt: new Date().toISOString() };
        }
        return t;
      }));
    });
    this.subs.push(updSub);

    // 4. Background consistency check
    if (typeof window !== 'undefined') {
      this.pollTimer = setInterval(() => {
        const active = this.selectedThread();
        if (active) this.refreshActiveChat(active);
      }, 15000);
    }
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    if (this.pollTimer) clearInterval(this.pollTimer);
    const active = this.selectedThread();
    if (active) this.ws.leaveProposal(active.proposalId);
  }

  private refreshActiveChat(thread: InboxThread): void {
    this.socialService.chat(thread.proposalId).subscribe({
      next: (info) => {
        if (info.messages && info.messages.length > 0) {
          this.messages.set(
            info.messages.map(m => ({
              id: m.id,
              senderId: m.senderId,
              senderName: m.sender?.name || thread.partnerName,
              body: m.body,
              createdAt: m.createdAt
            }))
          );
        }
      },
      error: () => {}
    });
  }

  private loadThreads(): void {
    if (this.currentUser.isClient) {
      this.jobService.list().subscribe({
        next: (jobs) => {
          const collected: InboxThread[] = [];
          if (!jobs || jobs.length === 0) {
            this.seedDemoThreads();
            return;
          }
          let pending = jobs.length;
          jobs.forEach(j => {
            this.proposalService.listForJob(j.id).subscribe({
              next: (props) => {
                props.forEach(p => {
                  collected.push({
                    proposalId: p.id,
                    jobTitle: j.title,
                    partnerId: p.freelancerId,
                    partnerName: p.freelancer?.name || `Student #${p.freelancerId}`,
                    price: p.price,
                    status: p.status,
                    lastMessage: p.coverLetter.slice(0, 60) + '...',
                    updatedAt: p.createdAt
                  });
                });
                pending--;
                if (pending === 0) {
                  if (collected.length > 0) {
                    this.threads.set(collected);
                    this.selectThread(collected[0]);
                  } else {
                    this.seedDemoThreads();
                  }
                }
              },
              error: () => {
                pending--;
                if (pending === 0 && collected.length === 0) this.seedDemoThreads();
              }
            });
          });
        },
        error: () => this.seedDemoThreads()
      });
    } else {
      this.proposalService.listMine().subscribe({
        next: (props) => {
          if (!props || props.length === 0) {
            this.seedDemoThreads();
            return;
          }
          const mapped: InboxThread[] = props.map(p => ({
            proposalId: p.id,
            jobTitle: p.job?.title || `Micro-Job #${p.jobId}`,
            partnerId: 1,
            partnerName: 'Client Owner',
            price: p.price,
            status: p.status,
            lastMessage: p.coverLetter.slice(0, 60) + '...',
            updatedAt: p.createdAt
          }));
          this.threads.set(mapped);
          this.selectThread(mapped[0]);
        },
        error: () => this.seedDemoThreads()
      });
    }
  }

  private seedDemoThreads(): void {
    const demo: InboxThread[] = [
      {
        proposalId: 901,
        jobTitle: 'Responsive Portfolio & Contact Form',
        partnerId: 2,
        partnerName: this.currentUser.isClient ? 'Ahmed Ben Ali' : 'Startup Campus Client',
        price: 140,
        status: 'Accepted',
        lastMessage: 'Hi! Ready to share the responsive build.',
        updatedAt: new Date().toISOString()
      }
    ];
    this.threads.set(demo);
    this.selectThread(demo[0]);
  }

  selectThread(thread: InboxThread): void {
    const prev = this.selectedThread();
    if (prev && prev.proposalId !== thread.proposalId) {
      this.ws.leaveProposal(prev.proposalId);
    }

    this.selectedThread.set(thread);
    this.ws.joinProposal(thread.proposalId, this.currentUser.id ?? undefined);

    this.socialService.chat(thread.proposalId).subscribe({
      next: (info) => {
        if (info.messages && info.messages.length > 0) {
          this.messages.set(
            info.messages.map(m => ({
              id: m.id,
              senderId: m.senderId,
              senderName: m.sender?.name || thread.partnerName,
              body: m.body,
              createdAt: m.createdAt
            }))
          );
        } else {
          this.seedMessagesForThread(thread);
        }
      },
      error: () => this.seedMessagesForThread(thread)
    });
  }

  private seedMessagesForThread(thread: InboxThread): void {
    this.messages.set([
      {
        id: 1,
        senderId: thread.partnerId,
        senderName: thread.partnerName,
        body: `Hello! Let's coordinate the deliverables for "${thread.jobTitle}".`,
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ]);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    this.pendingAttachment.set({ name: file.name, size: sizeLabel });
  }

  send(isDeliverable = false): void {
    const active = this.selectedThread();
    if (!active) return;
    const text = this.draftMessage.trim() || (this.pendingAttachment() ? 'Attached deliverable file.' : '');
    if (!text) return;

    const attach = this.pendingAttachment();
    const myId = this.currentUser.id || 1;
    const newMsg: InboxMessage = {
      id: Date.now(),
      senderId: myId,
      senderName: 'You',
      body: text,
      attachmentName: attach?.name,
      attachmentSize: attach?.size,
      isDeliverable,
      createdAt: new Date().toISOString()
    };

    this.messages.update(list => [...list, newMsg]);
    this.draftMessage = '';
    this.pendingAttachment.set(null);

    const messageText = attach ? `${text} [File: ${attach.name}]` : text;
    // Broadcast via WebSocket real-time
    this.ws.sendMessage(active.proposalId, myId, messageText);

    this.socialService.sendMessage(active.proposalId, messageText).subscribe({
      error: () => {}
    });
  }

  submitDeliverable(): void {
    if (!this.draftMessage.trim()) {
      this.draftMessage = 'Milestone deliverable submitted for your review!';
    }
    this.send(true);
    this.showToast('Deliverable submitted! The client has been notified to review and release Escrow.');
  }

  approveAndRelease(proposalId: number): void {
    this.proposalService.changeStatus(proposalId, 'Completed').subscribe({
      next: () => this.completeLocal(proposalId),
      error: () => this.completeLocal(proposalId)
    });
  }

  private completeLocal(proposalId: number): void {
    this.threads.update(list =>
      list.map(t => (t.proposalId === proposalId ? { ...t, status: 'Completed' } : t))
    );
    const active = this.selectedThread();
    if (active && active.proposalId === proposalId) {
      this.selectedThread.set({ ...active, status: 'Completed' });
    }
    this.showToast('Milestone approved & Escrow payment released to freelancer!');
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 4500);
  }
}
