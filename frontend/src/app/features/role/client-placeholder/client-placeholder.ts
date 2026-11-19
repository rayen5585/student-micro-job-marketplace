import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-client-placeholder',
  template: `
    <div style="max-width: 600px; margin: 80px auto; padding: 20px; font-family: Arial, sans-serif; text-align: center;">
      <h2>Redirecting to Marketplace...</h2>
      <p><a routerLink="/">Click here if you are not redirected automatically.</a></p>
    </div>
  `
})
export class ClientPlaceholder implements OnInit {
  private router = inject(Router);

  ngOnInit(): void {
    this.router.navigate(['/']);
  }
}
