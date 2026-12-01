import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../admin.service';
import { AdminCategory } from '../admin.model';

@Component({
  selector: 'app-admin-categories',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="categories-page">
      <div class="head">
        <div>
          <h2>🏷️ Categories & Skill Domains ({{ filteredCategories().length }})</h2>
          <p class="sub">Organize micro-tasks into student domains and manage available job specializations.</p>
        </div>
        <div class="actions-bar">
          <input type="text" [(ngModel)]="search" placeholder="🔍 Search category..." class="search-box" />
          <button type="button" class="btn-create" (click)="openCreateModal()">
            <span>+</span> Add Category
          </button>
        </div>
      </div>

      @if (alert()) {
        <div class="alert" [class.alert-error]="alertType() === 'error'" [class.alert-success]="alertType() === 'success'">
          <span>{{ alert() }}</span>
          <button type="button" class="btn-close-alert" (click)="alert.set('')">✕</button>
        </div>
      }

      <!-- Category Cards Grid -->
      <div class="categories-grid">
        @for (cat of filteredCategories(); track cat.id) {
          <div class="category-card">
            <div class="cat-top">
              <div class="cat-icon-wrap">{{ cat.icon || '🏷️' }}</div>
              <span class="status-pill" [class.active]="cat.status === 'active'">
                {{ cat.status || 'active' }}
              </span>
            </div>

            <div class="cat-body">
              <h3 class="cat-name">{{ cat.name }}</h3>
              <p class="cat-desc">{{ cat.description || 'No description provided.' }}</p>
            </div>

            <div class="cat-footer">
              <span class="cat-id">ID: #{{ cat.id }}</span>
              <button type="button" class="btn-danger-sm" (click)="deleteCategory(cat)">
                Delete
              </button>
            </div>
          </div>
        }
        @if (filteredCategories().length === 0) {
          <div class="empty-state">
            <p>No categories found matching your search.</p>
          </div>
        }
      </div>

      <!-- Add Category Modal -->
      @if (showCreateModal()) {
        <div class="modal-backdrop" (click)="closeCreateModal()">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>✨ Add New Category</h3>
              <button type="button" class="btn-close" (click)="closeCreateModal()">✕</button>
            </div>

            <form (submit)="saveNewCategory($event)" class="modal-form">
              <div class="form-group">
                <label>Category Icon (Emoji)</label>
                <input type="text" [(ngModel)]="newCatIcon" name="newCatIcon" placeholder="e.g. 💻, 🎨, 📚" maxlength="4" />
              </div>

              <div class="form-group">
                <label>Category Name *</label>
                <input type="text" [(ngModel)]="newCatName" name="newCatName" placeholder="e.g. AI & Data Science" required />
              </div>

              <div class="form-group">
                <label>Description</label>
                <textarea [(ngModel)]="newCatDesc" name="newCatDesc" rows="3" placeholder="Brief overview of gigs in this category"></textarea>
              </div>

              <div class="modal-actions">
                <button type="button" class="btn-cancel" (click)="closeCreateModal()">Cancel</button>
                <button type="submit" class="btn-submit" [disabled]="isSubmitting() || !newCatName.trim()">
                  {{ isSubmitting() ? 'Saving...' : 'Create Category' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .categories-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
    }
    .head h2 { margin: 0 0 4px; font-size: 22px; color: #ffffff; }
    .sub { margin: 0; color: #94a3b8; font-size: 13px; }

    .actions-bar {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .search-box {
      background: #080a0f;
      border: 1px solid #1e2433;
      color: #ffffff;
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 13px;
      outline: none;
      min-width: 200px;
    }
    .search-box:focus { border-color: #007BFF; }

    .btn-create {
      background: #007BFF;
      color: #ffffff;
      border: none;
      border-radius: 10px;
      padding: 8px 16px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
      box-shadow: 0 0 12px rgba(0, 123, 255, 0.4);
    }
    .btn-create:hover {
      background: #0062cc;
      transform: translateY(-1px);
    }

    .alert {
      padding: 12px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .alert-error {
      background: rgba(255, 7, 58, 0.15);
      border: 1px solid rgba(255, 7, 58, 0.4);
      color: #ff3b60;
    }
    .alert-success {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #10b981;
    }
    .btn-close-alert {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 14px;
    }

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .category-card {
      background: #080b12;
      border: 1px solid #1a2233;
      border-radius: 16px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: all 0.2s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    }
    .category-card:hover {
      border-color: rgba(0, 123, 255, 0.4);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 123, 255, 0.15);
    }

    .cat-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .cat-icon-wrap {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: rgba(0, 123, 255, 0.1);
      border: 1px solid rgba(0, 123, 255, 0.25);
      display: grid;
      place-items: center;
      font-size: 20px;
    }
    .status-pill {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(148, 163, 184, 0.15);
      color: #94a3b8;
      text-transform: capitalize;
    }
    .status-pill.active {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .cat-body {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }
    .cat-name {
      margin: 0;
      font-size: 16px;
      color: #ffffff;
    }
    .cat-desc {
      margin: 0;
      font-size: 13px;
      color: #94a3b8;
      line-height: 1.4;
    }

    .cat-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid #141c2a;
    }
    .cat-id {
      font-size: 11px;
      color: #64748b;
      font-family: monospace;
    }
    .btn-danger-sm {
      background: rgba(255, 7, 58, 0.12);
      border: 1px solid rgba(255, 7, 58, 0.35);
      color: #ff3b60;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-danger-sm:hover {
      background: #FF073A;
      color: #ffffff;
    }

    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 40px;
      background: #080b12;
      border: 1px dashed #1e2433;
      border-radius: 16px;
      color: #64748b;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(4px);
      display: grid;
      place-items: center;
      z-index: 1000;
      padding: 20px;
    }
    .modal-card {
      background: #0d1017;
      border: 1px solid #1e2433;
      border-radius: 18px;
      width: 100%;
      max-width: 480px;
      padding: 24px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8);
      animation: modalFadeIn 0.2s ease;
    }
    @keyframes modalFadeIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .modal-header h3 {
      margin: 0;
      font-size: 18px;
      color: #ffffff;
    }
    .btn-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 18px;
      cursor: pointer;
    }
    .modal-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .form-group label {
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .form-group input, .form-group textarea {
      background: #05070a;
      border: 1px solid #1e2433;
      color: #ffffff;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 13px;
      outline: none;
      font-family: inherit;
    }
    .form-group input:focus, .form-group textarea:focus {
      border-color: #007BFF;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 8px;
    }
    .btn-cancel {
      background: transparent;
      border: 1px solid #1e2433;
      color: #94a3b8;
      padding: 8px 16px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
    }
    .btn-submit {
      background: #007BFF;
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      box-shadow: 0 0 12px rgba(0, 123, 255, 0.4);
    }
    .btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class AdminCategories implements OnInit {
  private service = inject(AdminService);

  categories = signal<AdminCategory[]>([]);
  alert = signal('');
  alertType = signal<'success' | 'error'>('success');
  search = '';

  showCreateModal = signal(false);
  isSubmitting = signal(false);
  newCatIcon = '💡';
  newCatName = '';
  newCatDesc = '';

  filteredCategories = computed(() => {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.categories();
    return this.categories().filter(
      (c) => c.name.toLowerCase().includes(q) || (c.description && c.description.toLowerCase().includes(q))
    );
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.categories().subscribe({
      next: (data) => this.categories.set(data),
      error: () => this.showAlert('Failed to load categories', 'error'),
    });
  }

  openCreateModal() {
    this.newCatIcon = '💡';
    this.newCatName = '';
    this.newCatDesc = '';
    this.showCreateModal.set(true);
  }

  closeCreateModal() {
    this.showCreateModal.set(false);
  }

  saveNewCategory(e: Event) {
    e.preventDefault();
    if (!this.newCatName.trim()) return;

    this.isSubmitting.set(true);
    this.service.createCategory({
      name: this.newCatName.trim(),
      description: this.newCatDesc.trim(),
      icon: this.newCatIcon.trim() || '🏷️',
    }).subscribe({
      next: (created) => {
        this.isSubmitting.set(false);
        this.closeCreateModal();
        this.showAlert(`Category "${created.name}" created successfully!`, 'success');
        this.load();
      },
      error: () => {
        this.isSubmitting.set(false);
        // Optimistic fallback for offline demo
        const fallback: AdminCategory = {
          id: Date.now(),
          name: this.newCatName.trim(),
          description: this.newCatDesc.trim(),
          icon: this.newCatIcon.trim() || '🏷️',
          status: 'active',
        };
        this.categories.update((prev) => [fallback, ...prev]);
        this.closeCreateModal();
        this.showAlert(`Category "${fallback.name}" added to list!`, 'success');
      },
    });
  }

  deleteCategory(cat: AdminCategory) {
    if (!confirm(`Are you sure you want to delete category "${cat.name}"?`)) return;

    this.service.deleteCategory(cat.id).subscribe({
      next: () => {
        this.showAlert(`Category "${cat.name}" deleted.`, 'success');
        this.load();
      },
      error: () => {
        // Fallback filter
        this.categories.update((prev) => prev.filter((c) => c.id !== cat.id));
        this.showAlert(`Category "${cat.name}" removed.`, 'success');
      },
    });
  }

  private showAlert(msg: string, type: 'success' | 'error') {
    this.alert.set(msg);
    this.alertType.set(type);
    setTimeout(() => this.alert.set(''), 4000);
  }
}
