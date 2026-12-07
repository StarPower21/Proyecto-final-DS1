import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { WorkboardStore } from './workboard.store';

export const authGuard: CanActivateFn = () => {
  const store = inject(WorkboardStore);
  const router = inject(Router);
  if (store.autenticado()) return true;
  return router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const store = inject(WorkboardStore);
  const router = inject(Router);
  if (!store.autenticado()) return true;
  return router.createUrlTree(['/tableros']);
};
