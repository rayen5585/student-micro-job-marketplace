import { Component, ElementRef, OnDestroy, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe, Location, CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { SocialService } from '../social.service';
import { ChatInfo, ChatMessage } from '../proposal.model';
import { WebSocketChatService } from '../../../core/services/websocket-chat.service';

@Component({
  selector: 'app-proposal-chat',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="chat-container">
      <div class="top-nav-bar">
        <button class="btn-back" (click)="back()">← Back</button>
        <div class="ws-status-pill" [class.live]="wsStatus() === 'connected'">
          <span class="pulse-dot"></span>
          <span>{{ wsStatus() === 'connected' ? 'WebSocket Live & Connected' : 'Connecting to Real-Time Server...' }}</span>
        </div>
      </div>

      @if (error()) {
        <div class="alert-error">{{ error() }}</div>
      }

      @if (info(); as i) {
        <div class="chat-header">
          <div>
            <h2>💬 {{ i.proposal.jobTitle }}</h2>
            <p class="chat-sub">Instant direct messaging with <b>{{ other() }}</b></p>
          </div>
          <span class="status-badge" [class]="i.proposal.status.toLowerCase()">
            {{ i.proposal.status }}
          </span>
        </div>

        <div class="chat-box" #box>
          @for (m of i.messages; track m.id) {
            <div class="chat-msg" [class.mine]="m.senderId === me">
              <div class="bubble">
                <span class="body-text">{{ m.body }}</span>
                <small class="meta-time">{{ m.sender?.name || (m.senderId === me ? 'You' : other()) }} • {{ m.createdAt | date: 'shortTime' }}</small>
              </div>
            </div>
          }
          @if (i.messages.length === 0) {
            <div class="chat-empty">
              <span>👋</span>
              <p>No messages yet. Start the conversation!</p>
            </div>
          }
        </div>

        @if (isPeerTyping()) {
          <div class="typing-indicator">
            <span class="typing-animation">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </span>
            <small>{{ other() }} is typing...</small>
          </div>
        }

        <div class="chat-input-bar">
          <textarea
            rows="2"
            placeholder="Type your message... (Enter = Send, Shift+Enter = New line)"
            [value]="draft()"
            (input)="onTextInput($event)"
            (keydown.enter)="onEnter($event)"
          ></textarea>
          <button class="btn-send" [disabled]="!draft().trim() || sending()" (click)="send()">
            {{ sending() ? '...' : 'Send 🚀' }}
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .chat-container {
      max-width: 820px;
      margin: 0 auto;
    }

    .top-nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
      gap: 10px;
    }

    .btn-back {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid #1e2433;
      color: #cbd5e1;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-back:hover {
      background: rgba(0, 123, 255, 0.1);
      border-color: #007BFF;
      color: #389bff;
    }

    .ws-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      background: #080a0f;
      border: 1px solid #1e2433;
      padding: 5px 12px;
      border-radius: 9999px;
      transition: all 0.2s ease;
    }

    .ws-status-pill.live {
      color: #10b981;
      border-color: rgba(16, 185, 129, 0.35);
      background: rgba(16, 185, 129, 0.08);
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #f59e0b;
    }

    .ws-status-pill.live .pulse-dot {
      background: #10b981;
      box-shadow: 0 0 10px #10b981;
      animation: pulse 1.8s infinite;
    }

    @keyframes pulse {
      0% { opacity: 0.6; transform: scale(0.95); }
      50% { opacity: 1; transform: scale(1.15); }
      100% { opacity: 0.6; transform: scale(0.95); }
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 12px;
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 16px;
      padding: 16px 20px;
    }

    .chat-header h2 {
      margin: 0 0 4px;
      font-size: 20px;
      color: #ffffff;
    }

    .chat-sub {
      margin: 0;
      font-size: 13px;
      color: #94a3b8;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .status-badge.pending { background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); }
    .status-badge.accepted { background: rgba(0, 123, 255, 0.15); color: #389bff; border: 1px solid rgba(0, 123, 255, 0.3); }
    .status-badge.completed { background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
    .status-badge.rejected { background: rgba(255, 7, 58, 0.15); color: #ff3b60; border: 1px solid rgba(255, 7, 58, 0.3); }

    .chat-box {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 18px;
      padding: 24px;
      height: 480px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
    }

    .chat-msg {
      display: flex;
      justify-content: flex-start;
    }

    .chat-msg.mine {
      justify-content: flex-end;
    }

    .bubble {
      max-width: 70%;
      background: #101622;
      border: 1px solid #1e283d;
      border-radius: 16px 16px 16px 4px;
      padding: 12px 16px;
      color: #f1f5f9;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .chat-msg.mine .bubble {
      background: linear-gradient(135deg, #007BFF, #005ecb);
      border-color: #007BFF;
      border-radius: 16px 16px 4px 16px;
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(0, 123, 255, 0.3);
    }

    .body-text {
      font-size: 14px;
      line-height: 1.45;
      word-break: break-word;
      white-space: pre-wrap;
    }

    .meta-time {
      font-size: 11px;
      color: #94a3b8;
      align-self: flex-end;
    }

    .chat-msg.mine .meta-time {
      color: rgba(255, 255, 255, 0.8);
    }

    .chat-empty {
      margin: auto;
      text-align: center;
      color: #64748b;
    }
    .chat-empty span {
      font-size: 36px;
      display: block;
      margin-bottom: 8px;
    }

    .typing-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      color: #389bff;
      font-size: 12px;
      font-weight: 600;
      animation: fadeIn 0.2s ease;
    }

    .typing-animation {
      display: inline-flex;
      gap: 3px;
    }
    .typing-animation .dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: #389bff;
      animation: typingBlink 1.4s infinite ease-in-out both;
    }
    .typing-animation .dot:nth-child(1) { animation-delay: -0.32s; }
    .typing-animation .dot:nth-child(2) { animation-delay: -0.16s; }

    @keyframes typingBlink {
      0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
      40% { transform: scale(1); opacity: 1; }
    }

    .chat-input-bar {
      display: flex;
      gap: 12px;
      margin-top: 14px;
    }

    .chat-input-bar textarea {
      flex: 1;
      padding: 12px 16px;
      background: #080a0f;
      border: 1px solid #1e2433;
      border-radius: 14px;
      color: #ffffff;
      font-size: 14px;
      resize: none;
      font-family: inherit;
      transition: all 0.2s ease;
    }

    .chat-input-bar textarea:focus {
      outline: none;
      border-color: #007BFF;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
    }

    .btn-send {
      padding: 0 24px;
      background: #007BFF;
      color: #ffffff;
      border: none;
      border-radius: 14px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 123, 255, 0.35);
      transition: all 0.2s ease;
    }

    .btn-send:hover:not(:disabled) {
      background: #0062cc;
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(0, 123, 255, 0.55);
    }
    .btn-send:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .alert-error {
      padding: 12px 16px;
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      border-radius: 10px;
      color: #ff3b60;
      margin-bottom: 16px;
    }
  `,
})
export class ProposalChat implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private social = inject(SocialService);
  private ws = inject(WebSocketChatService);
  private location = inject(Location);

  proposalId = Number(this.route.snapshot.paramMap.get('id'));
  me = typeof localStorage !== 'undefined' ? Number(localStorage.getItem('userId') ?? localStorage.getItem('studentId')) : 0;

  info = signal<ChatInfo | null>(null);
  draft = signal('');
  sending = signal(false);
  error = signal('');
  isPeerTyping = signal(false);
  box = viewChild<ElementRef<HTMLDivElement>>('box');

  wsStatus = this.ws.status;

  private subs: Subscription[] = [];
  private typingTimeout?: ReturnType<typeof setTimeout>;
  private peerTypingTimer?: ReturnType<typeof setTimeout>;
  private backgroundSyncTimer?: ReturnType<typeof setInterval>;

  other = computed(() => {
    const p = this.info()?.proposal;
    if (!p) return '';
    return p.freelancer.id === this.me ? p.owner.name : p.freelancer.name;
  });

  ngOnInit() {
    if (typeof window === 'undefined') return;
    this.me = Number(localStorage.getItem('userId') ?? localStorage.getItem('studentId'));

    // 1. Initial HTTP load to retrieve proposal metadata & message history
    this.loadInitial();

    // 2. Connect to WebSocket room for this proposal
    this.ws.joinProposal(this.proposalId, this.me);

    // 3. Listen to incoming real-time WebSocket messages
    const msgSub = this.ws.messages$.subscribe((msg) => {
      if (Number(msg.proposalId) === Number(this.proposalId)) {
        this.appendRealtimeMessage({
          id: msg.id,
          proposalId: msg.proposalId,
          senderId: msg.senderId,
          body: msg.body,
          createdAt: msg.createdAt,
          sender: msg.sender as any,
        });
      }
    });
    this.subs.push(msgSub);

    // 4. Listen to peer typing events
    const typingSub = this.ws.typing$.subscribe((evt) => {
      if (Number(evt.proposalId) === Number(this.proposalId) && Number(evt.userId) !== Number(this.me)) {
        this.isPeerTyping.set(evt.isTyping);
        if (evt.isTyping) {
          if (this.peerTypingTimer) clearTimeout(this.peerTypingTimer);
          this.peerTypingTimer = setTimeout(() => this.isPeerTyping.set(false), 3000);
        }
      }
    });
    this.subs.push(typingSub);

    // 5. Background sync every 15s to guarantee consistency
    this.backgroundSyncTimer = setInterval(() => this.loadInitial(false), 15000);
  }

  ngOnDestroy() {
    this.subs.forEach((s) => s.unsubscribe());
    if (this.backgroundSyncTimer) clearInterval(this.backgroundSyncTimer);
    if (this.typingTimeout) clearTimeout(this.typingTimeout);
    if (this.peerTypingTimer) clearTimeout(this.peerTypingTimer);
    this.ws.leaveProposal(this.proposalId);
  }

  loadInitial(scrollToBottom = true) {
    this.social.chat(this.proposalId).subscribe({
      next: (data) => {
        this.error.set('');
        this.info.set(data);
        if (scrollToBottom) {
          this.scrollToBottom();
        }
      },
      error: (err) => this.error.set(err.error?.message ?? 'Failed to load the conversation'),
    });
  }

  private appendRealtimeMessage(newMsg: ChatMessage) {
    const current = this.info();
    if (!current) return;

    // Avoid duplicates
    const exists = current.messages.some((m) => m.id === newMsg.id);
    if (!exists) {
      this.info.set({
        ...current,
        messages: [...current.messages, newMsg],
      });
      this.scrollToBottom();
    }
  }

  onTextInput(e: Event) {
    const val = (e.target as HTMLTextAreaElement).value;
    this.draft.set(val);

    // Send typing broadcast
    this.ws.sendTyping(this.proposalId, this.me, true);
    if (this.typingTimeout) clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => {
      this.ws.sendTyping(this.proposalId, this.me, false);
    }, 1500);
  }

  onEnter(e: Event) {
    const k = e as KeyboardEvent;
    if (k.shiftKey) return;
    k.preventDefault();
    this.send();
  }

  send() {
    const body = this.draft().trim();
    if (!body || this.sending()) return;

    this.sending.set(true);
    this.ws.sendTyping(this.proposalId, this.me, false);

    // Try WebSocket direct sending first
    const sentViaWs = this.ws.sendMessage(this.proposalId, this.me, body);

    if (sentViaWs) {
      this.draft.set('');
      this.sending.set(false);
      this.scrollToBottom();
    } else {
      // Fallback to HTTP API
      this.social.sendMessage(this.proposalId, body).subscribe({
        next: (msg) => {
          this.draft.set('');
          this.sending.set(false);
          this.appendRealtimeMessage(msg as any);
        },
        error: (err) => {
          this.sending.set(false);
          this.error.set(err.error?.message ?? 'Failed to send message');
        },
      });
    }
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.box()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 50);
  }

  back() {
    this.location.back();
  }
}
