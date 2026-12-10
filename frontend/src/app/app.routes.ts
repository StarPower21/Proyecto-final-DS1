import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
export const routes: Routes = [
 {path:'',pathMatch:'full',redirectTo:'tableros'},
 {path:'login',canActivate:[guestGuard],loadComponent:()=>import('./features/auth/login.page').then(m=>m.LoginPage)},
 {path:'registro',canActivate:[guestGuard],loadComponent:()=>import('./features/auth/register.page').then(m=>m.RegisterPage)},
 {path:'recuperar',loadComponent:()=>import('./features/auth/recover.page').then(m=>m.RecoverPage)},
 {path:'invitacion',loadComponent:()=>import('./features/auth/invitation.page').then(m=>m.InvitationPage)},
 {path:'tableros',canActivate:[authGuard],loadComponent:()=>import('./features/boards/boards.page').then(m=>m.BoardsPage)},
 {path:'tableros/:id',canActivate:[authGuard],loadComponent:()=>import('./features/board/board.page').then(m=>m.BoardPage)},
 {path:'**',redirectTo:'tableros'}
];
