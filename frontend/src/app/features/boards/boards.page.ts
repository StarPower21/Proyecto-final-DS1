import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ROL_LABEL, RolMiembro, Tablero } from '../../core/models';
import { WorkboardStore } from '../../core/workboard.store';
import { AppHeader } from '../../shared/app-header';
import { Avatar } from '../../shared/avatar';

@Component({
  selector: 'app-boards-page',
  standalone: true,
  imports: [AppHeader, RouterLink, FormsModule, Avatar],
  template: `
    <div class="app-shell">
      <app-header />
      <main class="page">
        <div class="page-head">
          <h1>Mis tableros</h1>
          <button type="button" class="btn btn-primary" (click)="abrirCrear()">+ Crear tablero</button>
        </div>

        <div class="tabs">
          <button type="button" class="tab" [class.active]="tab() === 'activos'" (click)="tab.set('activos')">
            Activos ({{ activos().length }})
          </button>
          <button type="button" class="tab" [class.active]="tab() === 'archivados'" (click)="tab.set('archivados')">
            Archivados ({{ archivados().length }})
          </button>
        </div>

        <div class="boards-grid">
          @if (tab() === 'activos') {
            <button type="button" class="board-card-create" (click)="abrirCrear()">
              <span style="font-size:1.4rem">+</span>
              Crear tablero
            </button>
          }

          @for (tablero of visibles(); track tablero.id) {
            <a class="board-card" [routerLink]="['/tableros', tablero.id]">
              <div class="board-card-top">
                <h3>{{ tablero.nombre }}</h3>
                <span class="icon-btn" aria-hidden="true">⋯</span>
              </div>
              <span class="role-badge" [class]="rol(tablero)">Tu rol: {{ rolLabel(tablero) }}</span>
              <div class="wb-avatar-stack">
                @for (m of miembrosVisibles(tablero); track m.usuarioId) {
                  @if (store.usuarioPorId(m.usuarioId); as u) {
                    <app-avatar [user]="u" size="sm" />
                  }
                }
              </div>
            </a>
          }
        </div>
      </main>
    </div>

    @if (mostrarCrear()) {
      <div class="overlay" (click)="cerrarCrear()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h2>Crear tablero</h2>
            <button type="button" class="icon-btn" (click)="cerrarCrear()">✕</button>
          </div>
          <form (ngSubmit)="crear()">
            <div class="field">
              <label for="nombreTablero">Nombre del tablero</label>
              <input
                id="nombreTablero"
                name="nombreTablero"
                [(ngModel)]="nombreNuevo"
                placeholder="Ej. Proyecto Final DS1"
                autofocus
              />
              <p class="field-hint">Serás el administrador del tablero. Podrás invitar miembros después.</p>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" (click)="cerrarCrear()">Cancelar</button>
              <button type="submit" class="btn btn-primary" [disabled]="!nombreNuevo.trim()">Crear</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class BoardsPage {
  readonly store = inject(WorkboardStore);
  readonly tab = signal<'activos' | 'archivados'>('activos');
  readonly mostrarCrear = signal(false);
  nombreNuevo = '';

  readonly activos = computed(() =>
    this.store
      .tableros()
      .filter((t) => !t.archivado && this.esMiembro(t))
      .sort((a, b) => a.nombre.localeCompare(b.nombre)),
  );

  readonly archivados = computed(() =>
    this.store
      .tableros()
      .filter((t) => t.archivado && this.esMiembro(t))
      .sort((a, b) => a.nombre.localeCompare(b.nombre)),
  );

  readonly visibles = computed(() => (this.tab() === 'activos' ? this.activos() : this.archivados()));

  abrirCrear(): void {
    this.nombreNuevo = '';
    this.mostrarCrear.set(true);
  }

  cerrarCrear(): void {
    this.mostrarCrear.set(false);
  }

  crear(): void {
    const tablero = this.store.crearTablero(this.nombreNuevo);
    if (tablero) this.cerrarCrear();
  }

  rol(tablero: Tablero): RolMiembro {
    return this.store.rolEnTablero(tablero.id) ?? 'miembro';
  }

  rolLabel(tablero: Tablero): string {
    return ROL_LABEL[this.rol(tablero)];
  }

  miembrosVisibles(tablero: Tablero) {
    return tablero.miembros.filter((m) => !m.pendiente).slice(0, 5);
  }

  private esMiembro(tablero: Tablero): boolean {
    const uid = this.store.sesion()?.id;
    return !!uid && tablero.miembros.some((m) => m.usuarioId === uid && !m.pendiente);
  }
}
