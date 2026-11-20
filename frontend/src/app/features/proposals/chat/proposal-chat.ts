import { Component, ElementRef, OnDestroy, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { SocialService } from '../social.service';
import { ChatInfo } from '../proposal.model';

@Component({
  selector: 'app-proposal-chat',
  imports: [DatePipe],
  template: `
    <div class="chat-container">
      <button class="btn-back" (click)="back()">← Back</button>

      @if (error()) {
        <div class="alert-error">{{ error() }}</div>
      }

      @if (info(); as i) {
        <div class="chat-header">
          <div>
            <h2>💬 {{ i.proposal.jobTitle }}</h2>
            <p class="chat-sub">Live direct message with <b>{{ other() }}</b></p>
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
                <small class="meta-time">{{ m.sender?.name }} • {{ m.createdAt | date: 'shortTime' }}</small>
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

        <div class="chat-input-bar">
          <textarea
            rows="2"
            placeholder="Type your message... (Enter = Send, Shift+Enter = New line)"
            [value]="draft()"
            (input)="draft.set($any($event.target).value)"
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
      max-width: 800px;
      margin: 0 auto;
    }

    .btn-back {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid #1e2433;
      color: #cbd5e1;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13px;
      cursor: pointer;
      margin-bottom: 16px;
      transition: all 0.2s ease;
    }

    .btn-back:hover {
      background: rgba(0, 123, 255, 0.1);
      border-color: #007BFF;
      color: #389bff;
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 12px;
    }

    .chat-header h2 {
      margin: 0 0 4px;
      font-size: 22px;
    }

    .chat-sub {
      margin: 0;
      color: #94a3b8;
      font-size: 13px;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 3px 10px;
      border-radius: 9999px;
      text-transform: uppercase;
    }

    .status-badge.accepted {
      background: rgba(0, 123, 255, 0.15);
      border: 1px solid rgba(0, 123, 255, 0.35);
      color: #389bff;
    }

    .status-badge.completed {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #34d399;
    }

    .chat-box {
      height: 440px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
      padding: 20px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
    }

    .chat-msg {
      display: flex;
      max-width: 75%;
      align-self: flex-start;
    }

    .chat-msg.mine {
      align-self: flex-end;
    }

    .bubble {
      padding: 10px 16px;
      border-radius: 16px;
      background: #161b26;
      border: 1px solid #232a3b;
      color: #e2e8f0;
      word-break: break-word;
      white-space: pre-wrap;
      font-size: 14px;
    }

    .chat-msg.mine .bubble {
      background: #007BFF;
      border-color: #0062cc;
      color: #ffffff;
      box-shadow: 0 2px 12px rgba(0, 123, 255, 0.35);
    }

    .meta-time {
      display: block;
      font-size: 10px;
      opacity: 0.7;
      margin-top: 4px;
    }

    .chat-empty {
      margin: auto;
      text-align: center;
      color: #64748b;
    }

    .chat-empty span {
      font-size: 32px;
      display: block;
      margin-bottom: 8px;
    }

    .chat-input-bar {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }

    .chat-input-bar textarea {
      flex: 1;
      padding: 12px 16px;
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 12px;
      color: #ffffff;
      font-size: 14px;
      resize: none;
      font-family: inherit;
      transition: all 0.2s ease;
    }

    .chat-input-bar textarea:focus {
      outline: none;
      border-color: #007BFF;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.2);
    }

    .btn-send {
      padding: 0 24px;
      background: #007BFF;
      color: #ffffff;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 123, 255, 0.35);
      transition: all 0.2s ease;
    }

    .btn-send:hover:not(:disabled) {
      background: #0062cc;
      box-shadow: 0 6px 20px rgba(0, 123, 255, 0.55);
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
  private location = inject(Location);

  proposalId = Number(this.route.snapshot.paramMap.get('id'));
  me = typeof localStorage !== 'undefined' ? Number(localStorage.getItem('userId') ?? localStorage.getItem('studentId')) : 0;

  info = signal<ChatInfo | null>(null);
  draft = signal('');
  sending = signal(false);
  error = signal('');
  box = viewChild<ElementRef<HTMLDivElement>>('box');
  private timer?: ReturnType<typeof setInterval>;
  private lastCount = 0;

  other = computed(() => {
    const p = this.info()?.proposal;
    if (!p) return '';
    return p.freelancer.id === this.me ? p.owner.name : p.freelancer.name;
  });

  ngOnInit() {
    if (typeof window === 'undefined') return;
    this.me = Number(localStorage.getItem('userId') ?? localStorage.getItem('studentId'));
    this.load();
    this.timer = setInterval(() => this.load(), 5000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  load() {
    this.social.chat(this.proposalId).subscribe({
      next: (data) => {
        this.error.set('');
        this.info.set(data);
        if (data.messages.length !== this.lastCount) {
          this.lastCount = data.messages.length;
          setTimeout(() => {
            const el = this.box()?.nativeElement;
            if (el) el.scrollTop = el.scrollHeight;
          });
        }
      },
      error: (err) => this.error.set(err.error?.message ?? 'Failed to load the conversation'),
    });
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
    this.social.sendMessage(this.proposalId, body).subscribe({
      next: () => {
        this.draft.set('');
        this.sending.set(false);
        this.load();
      },
      error: (err) => {
        this.sending.set(false);
        this.error.set(err.error?.message ?? 'Failed to send');
      },
    });
  }

  back() {
    this.location.back();
  }
}
