import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  FiltrosTablero,
  Lista,
  ROL_DESC,
  ROL_LABEL,
  RolMiembro,
  Tarjeta,
} from '../../core/models';
import { WorkboardApiService } from '../../core/api/workboard-api.service';
import { WorkboardStore } from '../../core/workboard.store';
import { AppHeader } from '../../shared/app-header';
import { Avatar } from '../../shared/avatar';

@Component({
  selector: 'app-board-page',
  standalone: true,
  imports: [AppHeader, Avatar, FormsModule, RouterLink, DatePipe],
  templateUrl: './board.page.html',
})
export class BoardPage {
  readonly store = inject(WorkboardStore);
  private readonly api = inject(WorkboardApiService);
  readonly cargando = signal(false);
  readonly ocupado = signal(false);
  readonly errorCarga = signal(false);
  readonly faseApi = this.store.modoApi;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly tableroId = signal(Number(this.route.snapshot.paramMap.get('id')));
  readonly tablero = computed(() => this.store.tableroPorId(this.tableroId()));
  readonly listas = computed(() => this.store.listasDeTablero(this.tableroId()));
  readonly puedeEditar = computed(() => this.store.puedeEditarTarjetas(this.tableroId()));
  readonly puedeGestionar = computed(() => this.store.puedeGestionarEstructura(this.tableroId()));
  readonly esAdmin = computed(() => this.store.esAdmin(this.tableroId()));
  readonly esObservador = computed(() => this.store.esObservador(this.tableroId()));
  readonly rol = computed(() => this.store.rolEnTablero(this.tableroId()));

  readonly filtros = signal<FiltrosTablero>({
    texto: '',
    responsableId: null,
    etiquetaId: null,
    vencimiento: null,
  });

  readonly menuListaId = signal<string | null>(null);
  readonly mostrarLimite = signal<Lista | null>(null);
  readonly limiteValor = signal<string>('');
  readonly mostrarCrearTarjeta = signal<Lista | null>(null);
  readonly nuevaTarjetaTitulo = signal('');
  readonly nuevaTarjetaDesc = signal('');
  readonly mostrarNuevaLista = signal(false);
  readonly nuevaListaNombre = signal('');
  readonly tarjetaAbierta = signal<Tarjeta | null>(null);
  readonly mostrarMiembros = signal(false);
  readonly mostrarHistorial = signal(false);
  readonly editandoNombre = signal(false);
  readonly nombreEdit = signal('');
  readonly inviteEmail = signal('');
  readonly inviteRol = signal<RolMiembro>('miembro');
  readonly inviteError = signal<string | null>(null);
  readonly commentText = signal('');
  readonly checklistText = signal('');
  readonly draggingId = signal<string | null>(null);
  readonly dropListaId = signal<string | null>(null);
  readonly rolMenuUserId = signal<number | null>(null);

  readonly coincidencias = computed(() => {
    const f = this.filtros();
    return this.listas().reduce(
      (acc, lista) => acc + this.store.filtrarTarjetas(lista.id, f).length,
      0,
    );
  });

  readonly hayFiltros = computed(() => {
    const f = this.filtros();
    return !!(f.texto || f.responsableId != null || f.etiquetaId || f.vencimiento);
  });

  readonly historialTablero = computed(() =>
    this.store.historial().filter((h) => h.tableroId === this.tableroId()),
  );

  readonly miembrosActivos = computed(
    () => this.tablero()?.miembros.filter((m) => !m.pendiente) ?? [],
  );

  readonly etiquetas = this.store.etiquetas;
  readonly roles: RolMiembro[] = ['admin', 'miembro', 'observador'];
  readonly rolLabel = ROL_LABEL;
  readonly rolDesc = ROL_DESC;

  constructor() {
    if (this.faseApi) { void this.cargar(); }
    else if (!this.tablero()) void this.router.navigateByUrl('/tableros');
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    try { this.errorCarga.set(!await this.store.cargarInterior(this.tableroId())); }
    finally { this.cargando.set(false); }
  }

  private async operar(accion:()=>import('rxjs').Observable<unknown>): Promise<boolean> {
    if (this.ocupado() || this.cargando() || this.errorCarga() || this.tablero()?.archivado) return false;
    this.ocupado.set(true);
    try { return await this.store.operarInterior(this.tableroId(), accion); }
    finally { this.ocupado.set(false); }
  }

  tarjetasFiltradas(listaId: string): Tarjeta[] {
    return this.store.filtrarTarjetas(listaId, this.filtros());
  }

  etiqueta(id: string) {
    return this.store.etiquetas().find((e) => e.id === id);
  }

  usuario(id: number) {
    return this.store.usuarioPorId(id);
  }

  conteo(lista: Lista): string {
    const n = this.store.tarjetasDeLista(lista.id).length;
    if (lista.limite != null) return `${n} / ${lista.limite}${n >= lista.limite ? ' Límite' : ''}`;
    return String(n);
  }

  limiteAlcanzado(lista: Lista): boolean {
    return lista.limite != null && this.store.tarjetasDeLista(lista.id).length >= lista.limite;
  }

  fechaLabel(fecha: string | null): string {
    if (!fecha) return '';
    const d = new Date(fecha + 'T12:00:00');
    return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
  }

  esVencida(tarjeta: Tarjeta): boolean {
    return this.store.estadoVencimiento(tarjeta.fechaVencimiento) === 'vencida';
  }

  checklistDone(tarjeta: Tarjeta): number {
    return tarjeta.checklist.filter((c) => c.hecho).length;
  }

  setFiltroTexto(value: string): void {
    this.filtros.update((f) => ({ ...f, texto: value }));
  }

  setResponsable(value: string): void {
    this.filtros.update((f) => ({
      ...f,
      responsableId: value ? Number(value) : null,
    }));
  }

  setEtiqueta(value: string): void {
    this.filtros.update((f) => ({ ...f, etiquetaId: value || null }));
  }

  setVencimiento(value: string): void {
    this.filtros.update((f) => ({
      ...f,
      vencimiento: (value || null) as FiltrosTablero['vencimiento'],
    }));
  }

  limpiarFiltros(): void {
    this.filtros.set({ texto: '', responsableId: null, etiquetaId: null, vencimiento: null });
  }

  toggleMenuLista(id: string): void {
    this.menuListaId.update((cur) => (cur === id ? null : id));
  }

  abrirLimite(lista: Lista): void {
    this.menuListaId.set(null);
    this.mostrarLimite.set(lista);
    this.limiteValor.set(lista.limite == null ? '' : String(lista.limite));
  }

  async guardarLimite(): Promise<void> {
    if (this.faseApi) { const l=this.mostrarLimite(); const raw=String(this.limiteValor()??'').trim(); const n=raw?Number(raw):null; if(l && this.puedeGestionar() && (n===null || (Number.isInteger(n)&&n>=1)) && await this.operar(()=>this.api.actualizarLista(this.tableroId(),Number(l.id),{limite:n}))) this.mostrarLimite.set(null); return; }
    const lista = this.mostrarLimite();
    if (!lista) return;
    const raw = this.limiteValor().trim();
    const limite = raw === '' ? null : Number(raw);
    if (raw !== '' && (!Number.isFinite(limite) || (limite as number) < 1)) return;
    const result = this.store.definirLimite(lista.id, limite);
    if (!result.ok) {
      this.store.mostrarToast(result.error);
      return;
    }
    this.mostrarLimite.set(null);
  }

  async renombrarLista(lista: Lista): Promise<void> {
    if(this.faseApi){ this.menuListaId.set(null); const n=prompt('Nuevo nombre de la lista',lista.nombre)?.trim(); if(n && this.puedeGestionar()) await this.operar(()=>this.api.actualizarLista(this.tableroId(),Number(lista.id),{nombre:n})); return; }
    this.menuListaId.set(null);
    const nombre = prompt('Nuevo nombre de la lista', lista.nombre);
    if (nombre) this.store.renombrarLista(lista.id, nombre);
  }

  moverLista(lista: Lista, dir: -1 | 1): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    this.menuListaId.set(null);
    this.store.moverLista(lista.id, dir);
  }

  async archivarLista(lista: Lista): Promise<void> {
    if(this.faseApi){ this.menuListaId.set(null); if(this.puedeGestionar() && confirm('¿Archivar esta lista?')) await this.operar(()=>this.api.archivarLista(this.tableroId(),Number(lista.id))); return; }
    this.menuListaId.set(null);
    this.store.archivarLista(lista.id);
  }

  abrirCrearTarjeta(lista: Lista): void {
    if (!this.puedeEditar() || this.limiteAlcanzado(lista)) return;
    this.nuevaTarjetaTitulo.set('');
    this.nuevaTarjetaDesc.set('');
    this.mostrarCrearTarjeta.set(lista);
  }

  async crearTarjeta(): Promise<void> {
    if (this.faseApi) { const l=this.mostrarCrearTarjeta(); if(l && this.puedeEditar() && this.nuevaTarjetaTitulo().trim() && await this.operar(()=>this.api.crearTarjeta(Number(l.id),this.nuevaTarjetaTitulo().trim(),this.nuevaTarjetaDesc()))) this.mostrarCrearTarjeta.set(null); return; }
    const lista = this.mostrarCrearTarjeta();
    if (!lista) return;
    const t = this.store.crearTarjeta(lista.id, this.nuevaTarjetaTitulo(), this.nuevaTarjetaDesc());
    if (t) this.mostrarCrearTarjeta.set(null);
  }

  async crearLista(): Promise<void> {
    if (this.faseApi) { if (this.puedeGestionar() && this.nuevaListaNombre().trim() && await this.operar(()=>this.api.crearLista(this.tableroId(),this.nuevaListaNombre().trim()))) { this.nuevaListaNombre.set(''); this.mostrarNuevaLista.set(false); } return; }
    if (!this.nuevaListaNombre().trim()) return;
    this.store.crearLista(this.tableroId(), this.nuevaListaNombre());
    this.nuevaListaNombre.set('');
    this.mostrarNuevaLista.set(false);
  }

  abrirTarjeta(tarjeta: Tarjeta): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    this.tarjetaAbierta.set({ ...tarjeta, checklist: [...tarjeta.checklist], comentarios: [...tarjeta.comentarios] });
  }

  cerrarTarjeta(): void {
    this.tarjetaAbierta.set(null);
  }

  refrescarTarjetaAbierta(): void {
    const id = this.tarjetaAbierta()?.id;
    if (!id) return;
    const fresh = this.store.tarjetas().find((t) => t.id === id);
    if (fresh) this.tarjetaAbierta.set({ ...fresh });
  }

  guardarDescripcion(value: string): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t) return;
    this.store.actualizarTarjeta(t.id, { descripcion: value });
    this.refrescarTarjetaAbierta();
  }

  moverTarjetaSelect(listaId: string): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t) return;
    this.store.moverTarjeta(t.id, listaId);
    this.refrescarTarjetaAbierta();
  }

  toggleCheck(itemId: string): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t) return;
    this.store.toggleChecklist(t.id, itemId);
    this.refrescarTarjetaAbierta();
  }

  addCheck(): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t || !this.checklistText().trim()) return;
    this.store.agregarChecklistItem(t.id, this.checklistText());
    this.checklistText.set('');
    this.refrescarTarjetaAbierta();
  }

  addComment(): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t || !this.commentText().trim()) return;
    this.store.agregarComentario(t.id, this.commentText());
    this.commentText.set('');
    this.refrescarTarjetaAbierta();
  }

  alternarResponsable(usuarioId: number): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t) return;
    this.store.alternarResponsable(t.id, usuarioId);
    this.refrescarTarjetaAbierta();
  }

  alternarEtiqueta(etiquetaId: string): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t) return;
    this.store.alternarEtiqueta(t.id, etiquetaId);
    this.refrescarTarjetaAbierta();
  }

  cambiarFecha(fecha: string): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const t = this.tarjetaAbierta();
    if (!t) return;
    this.store.definirFechaVencimiento(t.id, fecha || null);
    this.refrescarTarjetaAbierta();
  }

  esResponsable(usuarioId: number): boolean {
    return this.tarjetaAbierta()?.responsableIds.includes(usuarioId) ?? false;
  }

  tieneEtiqueta(etiquetaId: string): boolean {
    return this.tarjetaAbierta()?.etiquetaIds.includes(etiquetaId) ?? false;
  }

  onDragStart(tarjeta: Tarjeta, event: DragEvent): void {
    if (!this.puedeEditar()) {
      event.preventDefault();
      return;
    }
    this.draggingId.set(tarjeta.id);
    event.dataTransfer?.setData('text/plain', tarjeta.id);
    event.dataTransfer!.effectAllowed = 'move';
  }

  onDragEnd(): void {
    this.draggingId.set(null);
    this.dropListaId.set(null);
  }

  onDragOver(lista: Lista, event: DragEvent): void {
    if (!this.puedeEditar()) return;
    event.preventDefault();
    this.dropListaId.set(lista.id);
  }

  async onDrop(lista: Lista, event: DragEvent): Promise<void> {
    if(this.faseApi){ event.preventDefault(); const id=event.dataTransfer?.getData('text/plain')||this.draggingId(); this.onDragEnd(); if(id && this.puedeEditar()) await this.operar(()=>this.api.moverTarjeta(Number(id),Number(lista.id))); return; }
    event.preventDefault();
    const id = event.dataTransfer?.getData('text/plain') || this.draggingId();
    this.dropListaId.set(null);
    this.draggingId.set(null);
    if (id) this.store.moverTarjeta(id, lista.id);
  }

  empezarEditarNombre(): void {
    if (!this.esAdmin()) return;
    this.nombreEdit.set(this.tablero()?.nombre ?? '');
    this.editandoNombre.set(true);
  }

  guardarNombre(): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    this.store.renombrarTablero(this.tableroId(), this.nombreEdit());
    this.editandoNombre.set(false);
  }

  archivarTablero(): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    if (!confirm('¿Archivar este tablero?')) return;
    this.store.archivarTablero(this.tableroId());
    void this.router.navigateByUrl('/tableros');
  }

  invitar(): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const result = this.store.invitarMiembro(this.tableroId(), this.inviteEmail(), this.inviteRol());
    if (!result.ok) {
      this.inviteError.set(result.error);
      return;
    }
    this.inviteError.set(null);
    this.inviteEmail.set('');
  }

  cambiarRol(usuarioId: number, rol: RolMiembro): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const result = this.store.cambiarRol(this.tableroId(), usuarioId, rol);
    if (!result.ok) this.store.mostrarToast(result.error);
    this.rolMenuUserId.set(null);
  }

  quitar(usuarioId: number): void {
    if (this.faseApi) { this.store.mostrarToast('Funcionalidad pendiente de integración.'); return; }
    const result = this.store.quitarMiembro(this.tableroId(), usuarioId);
    if (!result.ok) this.store.mostrarToast(result.error);
  }

  listaDeTarjeta(tarjeta: Tarjeta): Lista | undefined {
    return this.store.listas().find((l) => l.id === tarjeta.listaId);
  }

  progress(tarjeta: Tarjeta): number {
    if (!tarjeta.checklist.length) return 0;
    return Math.round((this.checklistDone(tarjeta) / tarjeta.checklist.length) * 100);
  }
}
