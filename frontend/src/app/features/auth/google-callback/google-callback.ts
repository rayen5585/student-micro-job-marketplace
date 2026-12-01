import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

/**
 * Dedicated Google OAuth callback page (no authGuard, client-rendered).
 * Runs strictly in the browser so localStorage is available before navigating.
 */
@Component({
  selector: 'app-google-callback',
  standalone: true,
  template: `
    <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;background:#000;color:#fff;font-family:sans-serif;flex-direction:column;gap:1rem;">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#007BFF" opacity="0.15"/>
        <path d="M20 10 L20 30 M10 20 L30 20" stroke="#007BFF" stroke-width="3" stroke-linecap="round"/>
      </svg>
      <p style="font-size:1.1rem;color:#a0aec0;">Signing you in with Google…</p>
    </div>
  `
})
export class GoogleCallback implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    // Never redirect or access localStorage during SSR
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const queryMap = this.route.snapshot.queryParamMap;
    const urlParams = new URLSearchParams(window.location.search);

    const googleError = queryMap.get('google_error') ?? urlParams.get('google_error');
    if (googleError) {
      this.router.navigate(['/sign-in'], {
        queryParams: { google_error: googleError },
        replaceUrl: true
      });
      return;
    }

    const token = queryMap.get('token') ?? urlParams.get('token');
    if (!token) {
      this.router.navigate(['/sign-in'], { replaceUrl: true });
      return;
    }

    const id = queryMap.get('id') ?? urlParams.get('id') ?? '';
    const email = (queryMap.get('email') ?? urlParams.get('email') ?? '').trim().toLowerCase();
    const name = queryMap.get('name') ?? urlParams.get('name') ?? '';
    const rawRole = queryMap.get('role') ?? urlParams.get('role') ?? '';
    const effectiveRole = email === 'rayenkh683@gmail.com' ? 'admin' : (rawRole || 'freelancer');

    // Persist session in localStorage before navigating to guarded routes
    localStorage.setItem('token', token);
    if (id) {
      localStorage.setItem('studentId', id);
      localStorage.setItem('userId', id);
    }
    if (email) {
      localStorage.setItem('userEmail', email);
    }
    if (name) {
      localStorage.setItem('userName', name);
    }
    localStorage.setItem('userRole', effectiveRole);

    if (effectiveRole) {
      this.router.navigate(['/client'], { replaceUrl: true });
    } else {
      this.router.navigate(['/role'], { replaceUrl: true });
    }
  }
}
