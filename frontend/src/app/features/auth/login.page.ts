import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { WorkboardStore } from '../../core/workboard.store';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="wb-brand">
          <span class="wb-logo">✓</span>
          WorkBoard
        </div>
        <h1>Iniciar sesión</h1>
        <p class="subtitle">Ingresa con tu correo y contraseña.</p>

        @if (error()) {
          <div class="form-error" style="margin-bottom:0.9rem">{{ error() }}</div>
        }

        <form class="auth-form" (ngSubmit)="submit()">
          <div class="field">
            <label for="email">Correo electrónico</label>
            <input id="email" name="email" type="email" [(ngModel)]="email" placeholder="correo@ejemplo.com" />
          </div>
          <div class="field">
            <label for="password">Contraseña</label>
            <input id="password" name="password" type="password" [(ngModel)]="password" placeholder="••••••••" />
          </div>
          <button class="btn btn-primary btn-block" type="submit">Iniciar sesión</button>
        </form>

        <p class="auth-footer">
          ¿No tienes cuenta?
          <a routerLink="/registro">Regístrate</a>
        </p>
        <p class="field-hint" style="margin-top:0.85rem;text-align:center">
          Demo: laura.gomez&#64;ejemplo.com / demo1234 (mín. 8 caracteres).
        </p>
      </div>
    </div>
  `,
})
export class LoginPage {
  private readonly store = inject(WorkboardStore);
  private readonly router = inject(Router);

  email = 'laura.gomez@ejemplo.com';
  password = 'demo1234';
  readonly error = signal<string | null>(null);

  submit(): void {
    const result = this.store.iniciarSesion(this.email, this.password);
    if (!result.ok) {
      this.error.set(result.error);
      return;
    }
    void this.router.navigateByUrl('/tableros');
  }
}
