import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { WorkboardStore } from '../core/workboard.store';
import { Avatar } from './avatar';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Avatar],
  template: `
    @if (store.sesion(); as user) {
      <header class="wb-header">
        <div style="display:flex;align-items:center;gap:.25rem">
          <a routerLink="/tableros" class="wb-brand">
            <span class="wb-logo">✓</span>
            WorkBoard
          </a>
          <a routerLink="/tableros" routerLinkActive="active" class="wb-nav-link">Mis tableros</a>
        </div>
        <div class="wb-header-user">
          <app-avatar [user]="user" />
          <span>{{ user.nombre }}</span>
          <button type="button" class="btn btn-ghost btn-sm" (click)="logout()">Cerrar sesión</button>
        </div>
      </header>
    }
  `,
})
export class AppHeader {
  readonly store = inject(WorkboardStore);
  private readonly router = inject(Router);

  async logout(): Promise<void> {
    await this.store.cerrarSesion();
    void this.router.navigateByUrl('/login');
  }
}
