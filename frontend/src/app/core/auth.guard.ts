import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { WorkboardStore } from './workboard.store';

export const authGuard: CanActivateFn = async () => {
  const store = inject(WorkboardStore);
  const router = inject(Router);
  return await store.validarSesion() ? true : router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = async () => {
  const store = inject(WorkboardStore);
  const router = inject(Router);
  return await store.validarSesion() ? router.createUrlTree(['/tableros']) : true;
};
