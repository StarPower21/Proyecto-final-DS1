import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { WorkboardApiService } from '../../core/api/workboard-api.service';
import { WorkboardStore } from '../../core/workboard.store';
import { guardarInvitacion, invitacionGuardada, limpiarInvitacion, tokenValido } from '../../core/invitacion-a8';

@Component({
  selector: 'app-invitation-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="wb-brand"><span class="wb-logo">✓</span> WorkBoard</div>
        <h1>Invitación a un tablero</h1>
        <p class="subtitle">Usa exactamente el correo que recibió la invitación. Antes de unirte al tablero debes tener una cuenta y verificar ese correo.</p>
        @if (error()) {
          <p class="form-error" role="alert">{{ error() }}</p>
        }
        @if (comprobando()) {
          <p role="status" aria-live="polite">Comprobando la sesión de este navegador…</p>
        } @else if (!token) {
          <form class="auth-form" (ngSubmit)="guardar()">
            <div class="field">
              <label for="codigo-invitacion">Código de invitación recibido</label>
              <input id="codigo-invitacion" name="codigo" [(ngModel)]="entrada" autocomplete="off" maxlength="64" required />
            </div>
            <button class="btn btn-primary" type="submit">Continuar</button>
          </form>
        } @else {
          <div style="display:grid;gap:.7rem">
            @if (store.sesion(); as u) {
              <p>Sesión actual: <strong>{{ u.email }}</strong></p>
              <p class="field-hint">Acepta únicamente si esta es la dirección invitada. Si el correo es diferente, puedes cerrar esta sesión y usar la cuenta correcta. Tu invitación se conservará.</p>
              <button type="button" class="btn btn-primary btn-block" [disabled]="ocupado()" (click)="aceptar()">{{ ocupado() ? 'Procesando…' : 'Aceptar con esta cuenta' }}</button>
              <button type="button" class="btn btn-secondary btn-block" [disabled]="ocupado()" (click)="cambiarCuenta('/registro')">Cerrar sesión y crear otra cuenta</button>
              <button type="button" class="btn btn-ghost btn-block" [disabled]="ocupado()" (click)="cambiarCuenta('/login')">Cerrar sesión y usar otra cuenta</button>
            } @else {
              <button type="button" class="btn btn-primary btn-block" [disabled]="ocupado()" (click)="cambiarCuenta('/registro')">Crear cuenta</button>
              <button type="button" class="btn btn-secondary btn-block" [disabled]="ocupado()" (click)="cambiarCuenta('/login')">Ya tengo cuenta</button>
            }
          </div>
        }
        <p><button type="button" class="btn btn-ghost" [disabled]="ocupado() || comprobando()" (click)="salir()">Cancelar invitación en este dispositivo</button></p>
      </div>
    </div>
  `,
})
export class InvitationPage {
  readonly store = inject(WorkboardStore);
  private readonly api = inject(WorkboardApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);

  token = invitacionGuardada();
  entrada = '';
  readonly comprobando = signal(true);
  readonly ocupado = signal(false);
  readonly error = signal('');

  constructor() {
    const t = this.route.snapshot.fragment;
    if (tokenValido(t)) {
      this.token = t;
      guardarInvitacion(t);
    } else if (t) {
      this.token = '';
      limpiarInvitacion();
      this.error.set('Enlace inválido.');
    }
    // El token se conserva en sessionStorage de esta pestaña, no en el URL.
    if (t) this.location.replaceState('/invitacion');
    void this.comprobarSesion();
  }

  private async comprobarSesion(): Promise<void> {
    try {
      await this.store.validarSesion();
    } catch {
      this.error.set('No se pudo comprobar la sesión. Reintenta o vuelve a abrir la invitación.');
    } finally {
      this.comprobando.set(false);
    }
  }

  guardar(): void {
    if (this.comprobando() || this.ocupado()) return;
    const t = this.entrada.trim();
    if (!tokenValido(t)) {
      this.error.set('El código debe tener 64 caracteres hexadecimales.');
      return;
    }
    this.token = t;
    guardarInvitacion(t);
    this.entrada = '';
    this.error.set('');
  }

  async aceptar(): Promise<void> {
    if (this.comprobando() || this.ocupado() || !tokenValido(this.token) || !this.store.sesion()) return;
    this.ocupado.set(true);
    this.error.set('');
    try {
      // El servidor comprueba correo verificado, coincidencia exacta, vigencia y permisos.
      const r = await firstValueFrom(this.api.aceptarInvitacion(this.token));
      limpiarInvitacion();
      this.token = '';
      await this.router.navigate(['/tableros', r.tableroId]);
    } catch (e) {
      const m = (e as { error?: { message?: unknown } })?.error?.message;
      this.error.set(typeof m === 'string' ? m : 'No se pudo aceptar la invitación.');
    } finally {
      this.ocupado.set(false);
    }
  }

  async cambiarCuenta(destino: '/login' | '/registro'): Promise<void> {
    if (this.comprobando() || this.ocupado() || !tokenValido(this.token)) return;
    this.ocupado.set(true);
    this.error.set('');
    const t = this.token;
    try {
      // Cierra también una sesión recuperada de localStorage antes de entrar a rutas de invitados.
      // Solo ocurre cuando la persona pulsa explícitamente una opción de cambio de cuenta.
      guardarInvitacion(t);
      await this.store.cerrarSesion();
      guardarInvitacion(t);
      if (!await this.router.navigateByUrl(destino)) {
        this.error.set('No se pudo abrir el formulario. Vuelve a intentarlo.');
      }
    } catch {
      this.error.set('No se pudo cambiar de cuenta. Vuelve a intentarlo.');
    } finally {
      this.ocupado.set(false);
    }
  }

  salir(): void {
    if (this.comprobando() || this.ocupado()) return;
    limpiarInvitacion();
    this.token = '';
    void this.router.navigateByUrl(this.store.sesion() ? '/tableros' : '/login');
  }
}
