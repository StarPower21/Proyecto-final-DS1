import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { WorkboardStore } from '../core/workboard.store';
import { Avatar } from './avatar';
import { ProfileSettings } from './profile-settings';
import { AccessibilitySettings } from './accessibility-settings';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Avatar, AccessibilitySettings, ProfileSettings],
  styles:[`.wb-account{position:relative}.wb-account summary{cursor:pointer;display:flex;align-items:center;gap:.5rem;list-style:none;padding:.45rem;border-radius:.5rem}.wb-account summary::-webkit-details-marker{display:none}.wb-account-panel{position:absolute;inset-inline-end:0;top:100%;width:min(19rem,88vw);max-height:75vh;overflow:auto;z-index:900;background:var(--wb-surface);color:var(--wb-text);border:1px solid var(--wb-border);border-radius:12px;padding:.8rem;box-shadow:0 10px 24px #0003;display:grid;gap:.45rem}.wb-account-panel button,.wb-account-panel a{width:100%;text-align:start;white-space:normal}.wb-account-panel small{overflow-wrap:anywhere}.wb-account-panel hr{width:100%;border:0;border-top:1px solid var(--wb-border)}.wb-account summary:focus-visible{outline:3px solid var(--wb-primary);outline-offset:3px}`],
  template: `
    @if (store.sesion(); as user) {
      <header class="wb-header">
        <div style="display:flex;align-items:center;gap:.25rem;flex-wrap:wrap">
          <a routerLink="/tableros" class="wb-brand"><span class="wb-logo">✓</span> WorkBoard</a>
          <a routerLink="/tableros" routerLinkActive="active" class="wb-nav-link">Mis tableros</a>
        </div>
        <div class="wb-header-user">
          <details class="wb-account" #cuenta (keydown.escape)="cerrarMenu($event,cuenta)">
            <summary aria-label="Abrir menú de cuenta"><app-avatar [user]="user" /><span>{{user.nombre}}</span><span aria-hidden="true">▾</span></summary>
            <div class="wb-account-panel">
              <strong>Cuenta</strong><span>{{user.nombre}}</span><small>{{user.email}}</small><hr />
              @if(store.modoApi){<app-profile-settings /><a class="btn btn-ghost btn-sm" routerLink="/invitacion" (click)="cuenta.open=false">Aceptar una invitación</a>}
              <hr /><strong>Preferencias</strong><app-accessibility-settings /><a class="btn btn-ghost btn-sm" routerLink="/tableros" (click)="cuenta.open=false">Mis tableros</a>
              <hr /><button type="button" class="btn btn-ghost btn-sm" (click)="logout()">Cerrar sesión</button>
            </div>
          </details>
        </div>
      </header>
    }
  `,
})
export class AppHeader {
  readonly store = inject(WorkboardStore);
  private readonly router = inject(Router);
  cerrarMenu(event:Event,menu:HTMLDetailsElement){if((event.target as HTMLElement|null)?.closest('dialog'))return;menu.open=false;menu.querySelector('summary')?.focus();}
  async logout(): Promise<void> {
    await this.store.cerrarSesion();
    void this.router.navigateByUrl('/login');
  }
}
