import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CurrentUser } from './current-user';

export const adminGuard: CanActivateFn = () => {
  const http = inject(HttpClient);
  const router = inject(Router);
  const currentUser = inject(CurrentUser);

  // If the user is not recognized as admin, strictly redirect to /client
  if (!currentUser.isAdmin) {
    return router.createUrlTree(['/client']);
  }

  return http.get<{ role?: string; email?: string }>('http://localhost:3000/api/admin/me').pipe(
    map((res) => {
      const isAllowed = res.role === 'admin' || res.email === 'rayenkh683@gmail.com' || currentUser.isAdmin;
      return isAllowed ? true : router.createUrlTree(['/client']);
    }),
    catchError(() => {
      // If offline or backend error, allow if currentUser is verified as admin (e.g. rayenkh683@gmail.com)
      return of(currentUser.isAdmin ? true : router.createUrlTree(['/client']));
    })
  );
};