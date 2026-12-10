import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ROL_LABEL, RolMiembro, Tablero } from '../../core/models';
import { WorkboardStore } from '../../core/workboard.store';
import { AppHeader } from '../../shared/app-header';
import { WbDialog,WbDialogService } from '../../shared/wb-dialog';
import { Avatar } from '../../shared/avatar';

@Component({
  selector: 'app-boards-page',
  standalone: true,
  imports: [AppHeader, RouterLink, FormsModule, Avatar,WbDialog],
  styles: [`
    .board-wrap { position: relative; min-width: 0; display: grid; }
    .board-menu-trigger { position: absolute; top: 16px; right: 16px; z-index: 2; }
    .board-menu { position: absolute; top: 48px; right: 16px; z-index: 10; background: var(--wb-surface); border: 1px solid var(--wb-border); border-radius: 8px; padding: 4px; box-shadow: 0 4px 12px #0002; }
    .board-menu button { display: block; width: 100%; text-align: left; padding: 9px 12px; background: transparent; border: 0; cursor: pointer; color: var(--wb-text); }
    .board-menu button:hover { background: var(--wb-bg); }
  `],
  template: `
    <app-wb-dialog />
    <div class="app-shell">
      <app-header />
      <main class="page" (click)="menuId.set(null)" (keydown.escape)="menuId.set(null)">
        <div class="page-head">
          <h1>Mis tableros</h1>
          <button type="button" class="btn btn-primary" [disabled]="cargando() || gestionando() || creando()" (click)="abrirCrear()">+ Crear tablero</button>
        </div>

        <div class="tabs">
          <button type="button" class="tab" [class.active]="tab() === 'activos'" (click)="tab.set('activos')">
            Activos ({{ activos().length }})
          </button>
          <button type="button" class="tab" [class.active]="tab() === 'archivados'" (click)="tab.set('archivados')">
            Archivados ({{ archivados().length }})
          </button>
          <button type="button" class="tab" [class.active]="tab() === 'papelera'" (click)="tab.set('papelera')">Papelera ({{ papelera().length }})</button>
        </div>

        @if (store.errorTableros(); as mensaje) {
          <p class="form-error">{{ mensaje }}</p>
        }
        @if (cargando()) { <p role="status">Cargando tableros...</p> }
        <div class="boards-grid">
          @if (tab() === 'activos') {
            <button type="button" class="board-card-create" [disabled]="cargando() || gestionando() || creando()" (click)="abrirCrear()">
              <span style="font-size:1.4rem">+</span>
              Crear tablero
            </button>
          }

          @for (tablero of visibles(); track tablero.id) {
            <div class="board-wrap"><a class="board-card" [routerLink]="tablero.archivado ? null : ['/tableros', tablero.id]">
              <div class="board-card-top">
                <h3>{{ tablero.nombre }}</h3>
                <span class="icon-btn" aria-hidden="true" style="visibility:hidden">⋯</span>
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
            @if (rol(tablero) === 'admin') {
              <button type="button" class="icon-btn board-menu-trigger" aria-label="Opciones del tablero" [attr.aria-expanded]="menuId() === tablero.id" [disabled]="gestionando()" (click)="abrirMenu($event, tablero.id)">⋯</button>
              @if (menuId() === tablero.id) {
                <div class="board-menu" (click)="$event.stopPropagation()">
                  @if (tablero.eliminado) {
                    <button type="button" (click)="gestionar(tablero, 'recuperar')">Recuperar a archivados</button>
                    <button type="button" style="color:var(--wb-danger)" (click)="gestionar(tablero, 'purgar')">Eliminar definitivamente de WorkBoard</button>
                  } @else if (tablero.archivado) {
                    <button type="button" (click)="gestionar(tablero, 'restaurar')">Restaurar tablero</button>
                    <button type="button" style="color:var(--wb-danger)" (click)="gestionar(tablero, 'eliminar')">Eliminar tablero</button>
                  } @else {
                    <button type="button" (click)="gestionar(tablero, 'renombrar')">Renombrar</button>
                    <button type="button" (click)="gestionar(tablero, 'archivar')">Archivar tablero</button>
                    <button type="button" style="color:var(--wb-danger)" (click)="gestionar(tablero, 'eliminar')">Eliminar tablero</button>
                  }
                </div>
              }
            }
            </div>
          }
        </div>
      @if(store.toast(); as msg){<div class="toast" role="status">{{msg}}</div>}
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
                [(ngModel)]="nombreNuevo" [disabled]="creando()" maxlength="100"
                placeholder="Ej. Proyecto Final DS1"
                autofocus
              />
              <p class="field-hint">Serás el administrador del tablero. Podrás invitar miembros después.</p>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" [disabled]="creando()" (click)="cerrarCrear()">Cancelar</button>
              <button type="submit" class="btn btn-primary" [disabled]="!nombreNuevo.trim() || creando()">{{ creando() ? 'Creando...' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class BoardsPage implements OnInit {
  readonly store = inject(WorkboardStore);
  readonly dialog=inject(WbDialogService);
  readonly tab = signal<'activos' | 'archivados' | 'papelera'>('activos');
  readonly mostrarCrear = signal(false);
  nombreNuevo = '';
  readonly creando = signal(false);
  readonly menuId = signal<number | null>(null);
  readonly gestionando = signal(false);

  abrirMenu(event: MouseEvent, id: number): void {
    event.stopPropagation();
    this.menuId.update(actual => actual === id ? null : id);
  }

  async gestionar(tablero: Tablero, accion: 'renombrar' | 'archivar' | 'restaurar' | 'eliminar' | 'recuperar' | 'purgar'): Promise<void> {
    if (this.gestionando() || this.creando() || this.cargando()) return;
    this.menuId.set(null);
    let nombre = '';
    if (accion === 'renombrar') {
      nombre = (await this.dialog.preguntar('Nuevo nombre del tablero', tablero.nombre))?.trim() ?? '';
      if (!nombre || nombre === tablero.nombre) return;
      if (nombre.length > 100) { this.store.mostrarToast('Máximo 100 caracteres.'); return; }
    }
    if(accion==='purgar' && (!tablero.eliminado || !await this.dialog.confirmar('¿Eliminar definitivamente de WorkBoard? No podrás recuperarlo. Se conservarán los datos e historial para auditoría.'))) return;
    this.gestionando.set(true);
    try {
      if (!await this.store.gestionarTableroReal(tablero.id, accion, nombre)) {
        this.store.mostrarToast(this.store.errorTableros() ?? 'No se pudo completar la operación.');
      }
    } finally { this.gestionando.set(false); }
  }

  readonly cargando = signal(false);

  async ngOnInit(): Promise<void> {
    this.cargando.set(true);
    try { await this.store.cargarMisTableros(); }
    finally { this.cargando.set(false); }
  }

  readonly activos = computed(() =>
    this.store
      .tableros()
      .filter((t) => !t.archivado && !t.eliminado && this.esMiembro(t))
      .sort((a, b) => a.nombre.localeCompare(b.nombre)),
  );

  readonly archivados = computed(() =>
    this.store
      .tableros()
      .filter((t) => t.archivado && !t.eliminado && this.esMiembro(t))
      .sort((a, b) => a.nombre.localeCompare(b.nombre)),
  );

  readonly papelera = computed(()=>this.store.tableros().filter(t=>t.eliminado && this.rol(t)==='admin').sort((a,b)=>a.nombre.localeCompare(b.nombre)));
  readonly visibles = computed(() => this.tab()==='papelera'?this.papelera():this.tab()==='activos'?this.activos():this.archivados());

  abrirCrear(): void {
    this.nombreNuevo = '';
    this.mostrarCrear.set(true);
  }

  cerrarCrear(): void {
    if (!this.creando()) this.mostrarCrear.set(false);
  }

  async crear(): Promise<void> {
    if (this.creando() || this.gestionando() || this.cargando() || !this.nombreNuevo.trim()) return;
    this.creando.set(true);
    try {
      if (await this.store.crearTableroReal(this.nombreNuevo)) this.mostrarCrear.set(false);
      else this.store.mostrarToast(this.store.errorTableros() ?? "No se pudo crear el tablero.");
    } finally {
      this.creando.set(false);
    }
  }

  abrirTablero(event: MouseEvent): void {
    if (!this.store.modoApi) return;
    event.preventDefault();
    this.store.errorTableros.set('La integración del interior del tablero continúa pendiente.');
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