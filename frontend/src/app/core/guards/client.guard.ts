import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CurrentUser } from '../services/current-user';

export const clientGuard: CanActivateFn = () => {
  const router = inject(Router);
  const currentUser = inject(CurrentUser);

  // If SSR, let browser re-check
  if (typeof localStorage === 'undefined') {
    return true;
  }

  if (!currentUser.isClient) {
    return router.createUrlTree(['/client']);
  }

  return true;
};
