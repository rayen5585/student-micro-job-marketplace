import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CurrentUser } from '../services/current-user';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const currentUser = inject(CurrentUser);

  // Strictly block any non-admin from accessing the admin dashboard
  if (!currentUser.isAdmin) {
    return router.createUrlTree(['/client']);
  }

  return true;
};
