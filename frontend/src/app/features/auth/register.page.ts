import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { WorkboardStore } from '../../core/workboard.store';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="wb-brand">
          <span class="wb-logo">✓</span>
          WorkBoard
        </div>
        <h1>Crear cuenta</h1>
        <p class="subtitle">Regístrate para crear tableros y colaborar con tu equipo.</p>

        @if (error()) {
          <div class="form-error" style="margin-bottom:0.9rem">{{ error() }}</div>
        }

        <form class="auth-form" (ngSubmit)="submit()">
          <div class="field">
            <label for="nombre">Nombre completo</label>
            <input id="nombre" name="nombre" [(ngModel)]="nombre" placeholder="Ej. Laura Gómez" />
          </div>
          <div class="field">
            <label for="email">Correo electrónico</label>
            <input id="email" name="email" type="email" [(ngModel)]="email" placeholder="correo@ejemplo.com" />
          </div>
          <div class="field">
            <label for="password">Contraseña</label>
            <input id="password" name="password" type="password" [(ngModel)]="password" placeholder="••••••••" />
          </div>
          <div class="field">
            <label for="confirm">Confirmar contraseña</label>
            <input id="confirm" name="confirm" type="password" [(ngModel)]="confirm" placeholder="••••••••" />
          </div>
          <button class="btn btn-dark btn-block" type="submit">Registrarse</button>
        </form>

        <p class="auth-footer">
          ¿Ya tienes cuenta?
          <a routerLink="/login">Inicia sesión</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterPage {
  private readonly store = inject(WorkboardStore);
  private readonly router = inject(Router);

  nombre = '';
  email = '';
  password = '';
  confirm = '';
  private enviando = false;
  readonly error = signal<string | null>(null);

  async submit(): Promise<void> {
    if (this.enviando) return;
    this.enviando = true;
    this.error.set(null);
    const result = await this.store.registrar(this.nombre, this.email, this.password, this.confirm);
    this.enviando = false;
    if (!result.ok) {
      this.error.set(result.error);
      return;
    }
    void this.router.navigateByUrl('/tableros');
  }
}
