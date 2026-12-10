import { effect } from '@angular/core';
import { notificarDispositivo } from '../../core/notificaciones-dispositivo';
import { WbDialog,WbDialogService } from '../../shared/wb-dialog';
import { DestroyRef } from '@angular/core';
import { aFechaLocal, aInstante, avisoActivo } from '../../core/planificacion';
import { DatePipe } from '@angular/common';
import { Component, computed, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  COLOR_LISTA_PREDETERMINADO,
  esColorListaValido,
  normalizarColorLista,
  textoSobreColorLista,
  FiltrosTablero,
  EventoHistorial,
  Lista,
  ROL_DESC,
  ROL_LABEL,
  RolMiembro,
  Tarjeta,
  tarjetaCumplida,
} from '../../core/models';
import { WorkboardApiService, type InvitacionPendiente } from '../../core/api/workboard-api.service';
import { WorkboardStore } from '../../core/workboard.store';
import { AppHeader } from '../../shared/app-header';
import { Avatar } from '../../shared/avatar';

@Component({
  selector: 'app-board-page',
  standalone: true,
  imports: [AppHeader, Avatar, FormsModule, RouterLink, DatePipe,WbDialog],
  templateUrl: './board.page.html',
  styleUrls: ['./board-actions.css'],
  styles: [`
    /* Estilos exclusivos de la personalización de colores. */
    .wb-lista-color { height: 5px; border-radius: 5px; border: 1px solid #0002; margin: 0 0 .65rem; }
    .wb-tarjeta-coloreada .tarjeta-title,
    .wb-tarjeta-coloreada .tarjeta-meta,
    .wb-tarjeta-coloreada .meta-left { color: var(--wb-card-text); }
    .wb-tarjeta-coloreada .meta-left .vencida { color: #991b1b; background: #fff1f2; border-radius: 4px; padding: 1px 4px; }
    /* Menú independiente del área desplazable del Kanban. */
    .wb-menu-capa { position: fixed; inset: 0; z-index: 1000; overflow: hidden; overscroll-behavior: contain; }
    .wb-menu-flotante {
      position: fixed; inset: auto; z-index: 1001; margin: 0;
      width: min(270px, calc(100vw - 16px)); min-width: 0;
      box-sizing: border-box; overflow-x: hidden; overflow-y: auto;
      overscroll-behavior: contain;
    }
    .wb-menu-titulo { display:flex; justify-content:space-between; align-items:center; padding:.35rem .5rem; font-weight:700; }
    .wb-menu-flotante hr { border:0; border-top:1px solid #94a3b844; margin:.35rem; }
    .wb-menu-flotante .wb-menu-titulo button { width:auto; }
    /* Solo el contenido central del selector se desplaza. */
    .wb-color-overlay {
      position: fixed; inset: 0; z-index: 1100; display: flex;
      align-items: center; justify-content: center; padding: 12px;
      box-sizing: border-box; overflow: hidden; overscroll-behavior: contain;
    }
    .wb-color-modal {
      display: flex; flex-direction: column; box-sizing: border-box;
      width: 100%; max-width: 540px; min-height: 0;
      max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px);
      overflow: hidden;
    }
    .wb-color-modal > .modal-head, .wb-color-modal > .modal-actions { flex: 0 0 auto; }
    .wb-color-cuerpo { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; padding: 4px; }
    .wb-color-modal > .modal-actions { margin-top: .75rem; flex-wrap: wrap; }
    .wb-color-paleta { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: .35rem; margin: .5rem 0 1rem; }
    .wb-color-opcion { aspect-ratio: 1; min-width: 0; border-radius: 6px; border: 1px solid #64748b66; cursor: pointer; font-weight: 700; font-size: 1rem; display: grid; place-items: center; }
    .wb-color-opcion[aria-pressed="true"] { outline: 2px solid #2563eb; outline-offset: 1px; }
    .wb-color-opcion:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
    .wb-color-personalizado { display: flex; align-items: center; gap: .7rem; }
    .wb-color-personalizado input[type=color] { flex: 0 0 48px; width: 48px; height: 40px; padding: 3px; cursor: pointer; }
    .wb-color-personalizado .input { flex: 1; min-width: 0; }
    .wb-color-preview { border: 1px solid #64748b66; border-radius: 8px; padding: .8rem; margin: .45rem 0 1rem; }
    .wb-color-preview strong { display: block; }
    .wb-color-preview small { display: block; margin-top: .25rem; }
    .wb-detalle-modal { max-height:calc(100dvh - 24px); display:flex; flex-direction:column; overflow:hidden; }
    .wb-detalle-modal > .modal-head { flex:0 0 auto; }
    .wb-detalle-modal .detail-layout { overflow:auto; min-height:0; overscroll-behavior:contain; }
    .wb-check-row { display:flex; align-items:center; gap:.35rem; }
    .wb-check-row .check-item { flex:1; min-width:0; overflow-wrap:anywhere; }
    .wb-lote-preview { max-height:150px; overflow:auto; padding-left:1.4rem; font-size:.85rem; }
    .wb-card-wrap{position:relative;min-width:0}.wb-card-wrap>.tarjeta{width:100%;padding-left:2.5rem;padding-right:3.5rem;box-sizing:border-box}.wb-card-check{position:absolute;left:.5rem;top:.65rem;z-index:1;border:1px solid #64748b;border-radius:50%;width:1.6rem;height:1.6rem;background:var(--wb-surface);color:var(--wb-text);cursor:pointer;font-weight:700}.wb-card-check[aria-pressed="true"]{background:#166534;color:#fff;border-color:#166534}.wb-card-final{margin:.1rem 0 .5rem;width:100%;white-space:normal}
    .wb-completa { color:#166534; background:#dcfce7; border-radius:4px; padding:2px 5px; font-weight:700; }
    .wb-agenda-item { display:flex; gap:.65rem; justify-content:space-between; text-align:left; width:100%; margin:.4rem 0; white-space:normal; }
    /* Detalle fiel al wireframe: contenido principal a la izquierda, propiedades a la derecha. */
    .wb-detalle-modal { width:min(100%, 65rem); }
    .wb-detalle-modal .detail-layout { grid-template-columns:minmax(0, 1.6fr) minmax(0, 1fr); gap:1rem; padding:.2rem .3rem .5rem; }
    .wb-detalle-modal .detail-main, .wb-detalle-modal .detail-side { min-width:0; }
    .wb-detalle-modal .detail-main .detail-section { border-bottom:1px solid var(--wb-border); padding-bottom:1rem; margin-bottom:1rem; }
    .wb-detalle-modal .detail-main .detail-section:last-child { border-bottom:0; }
    .wb-detalle-modal .wb-editor { display:grid; gap:.65rem; }
    .wb-detalle-modal .wb-editor textarea { width:100%; min-height:8rem; resize:vertical; }
    .wb-detalle-modal .wb-editor .btn { justify-self:end; white-space:normal; }
    .wb-detalle-modal .wb-comment-editor { display:grid; gap:.45rem; margin:.65rem 0; }
    .wb-detalle-modal .wb-comment-editor .btn { justify-self:end; }
    .wb-detalle-modal .side-box > summary { cursor:pointer; font-weight:700; overflow-wrap:anywhere; }
    .wb-detalle-modal .side-box[open] > summary { margin-bottom:.65rem; }
    .wb-etiqueta-paleta { display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.25rem; }
    .wb-detalle-modal .wb-side-controls { display:grid; gap:.55rem; }
    .wb-detalle-modal .wb-responsables { max-height:12rem; overflow:auto; overscroll-behavior:contain; }
    .wb-detalle-modal .wb-responsables label { overflow-wrap:anywhere; }
    .wb-detalle-modal .wb-section-heading { display:flex; justify-content:space-between; flex-wrap:wrap; gap:.45rem; align-items:center; margin-bottom:.5rem; }
    .wb-detalle-modal .wb-section-heading h3 { margin:0; }
    .wb-detalle-modal .wb-fecha-controls { display:grid; gap:.5rem; margin-top:.55rem; }
    .wb-detalle-modal .detail-side h4 { overflow-wrap:anywhere; }
    .wb-detalle-modal .detail-section p { white-space:pre-wrap; overflow-wrap:anywhere; }
    .wb-menu-flotante { overscroll-behavior:contain; }
    @media(max-width:900px) { .wb-detalle-modal .detail-layout { grid-template-columns:minmax(0,1fr); } }
    @media (max-width: 380px) { .wb-color-paleta { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  `],
})
export class BoardPage {
  readonly store = inject(WorkboardStore);
  readonly dialog=inject(WbDialogService);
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
  readonly puedeEditar = computed(() => !this.tablero()?.archivado && this.store.puedeEditarTarjetas(this.tableroId()));
  readonly puedeGestionar = computed(() => !this.tablero()?.archivado && this.store.puedeGestionarEstructura(this.tableroId()));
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
  private botonMenuLista: HTMLElement | null = null;
  readonly listaMenuActiva = computed(() => this.listas().find(l => l.id === this.menuListaId()) ?? null);
  readonly menuListaPosicion = signal<{ left: number; top: number | null; bottom: number | null; maxHeight: number }>({
    left: 8, top: 8, bottom: null, maxHeight: 340,
  });
  readonly mostrarColorLista = signal<Lista | null>(null);
  readonly colorEdicion = signal(COLOR_LISTA_PREDETERMINADO);
  readonly errorColor = signal<string | null>(null);
  readonly colorValido = computed(() => esColorListaValido(this.colorEdicion()));
  readonly colorVistaPrevia = computed(() => this.colorValido()
    ? normalizarColorLista(this.colorEdicion())
    : normalizarColorLista(this.mostrarColorLista()?.color));
  readonly paletaColores = [
    '#FFFFFF', '#F3F4F6', '#D1D5DB', '#9CA3AF',
    '#FECACA', '#F87171', '#EF4444', '#991B1B',
    '#FED7AA', '#FB923C', '#EA580C', '#9A3412',
    '#FEF3C7', '#FDE047', '#EAB308', '#A16207',
    '#D9F99D', '#A3E635', '#65A30D', '#365314',
    '#DCFCE7', '#86EFAC', '#22C55E', '#166534',
    '#CCFBF1', '#5EEAD4', '#14B8A6', '#115E59',
    '#DBEAFE', '#93C5FD', '#3B82F6', '#1E40AF',
    '#E0E7FF', '#A5B4FC', '#6366F1', '#3730A3',
    '#F3E8FF', '#D8B4FE', '#A855F7', '#6B21A8',
    '#FCE7F3', '#F9A8D4', '#EC4899', '#9D174D',
    '#E7D5C4', '#A78B71', '#78716C', '#374151',
  ] as const;
  readonly accionLista = signal<'copiar' | 'mover' | 'ordenar' | 'posicion' | null>(null);
  readonly listaAccion = signal<Lista | null>(null);
  readonly nombreCopia = signal('');
  readonly destinoTodas = signal('');
  readonly nuevaPosicion = signal(0);
  readonly criterioOrden = signal<'titulo' | 'creacion' | 'creacion_desc' | 'vencimiento'>('titulo');
  readonly mostrarArchivadas = signal(false);
  readonly panelArchivados = viewChild<ElementRef<HTMLDialogElement>>('panelArchivados');
  readonly panelMenuTablero = viewChild<ElementRef<HTMLDialogElement>>('panelMenuTablero');
  readonly mostrarMenuTablero = signal(false);
  readonly menuTableroSeccion = signal<'principal' | 'etiquetas' | 'configuracion'>('principal');
  readonly pestanaArchivados = signal<'tarjetas' | 'listas'>('tarjetas');
  readonly buscarArchivado = signal('');
  readonly mensajeArchivados = signal('');
  readonly seccionTarjeta = signal<'detalle' | 'etiquetas' | 'miembros' | 'fechas' | 'mover' | 'copiar'>('detalle');
  readonly menuTarjetaId = signal<string | null>(null);
  readonly tarjetaMenuActiva = computed(() => {
    const id = this.menuTarjetaId();
    return id ? this.listas().flatMap(l => this.tarjetasFiltradas(l.id)).find(t => t.id === id) : undefined;
  });
  readonly archivadasTarjeta=signal<{id:number;titulo:string;lista:string;listaArchivada:boolean;archivadaEn?:string|null;purgaDesde?:string|null}[]>([]);
  readonly archivadasLista = signal<{id:number; nombre:string; color:string;archivadaEn?:string|null;purgaDesde?:string|null}[]>([]);
  readonly cargandoArchivadas = signal(false);
  readonly errorArchivadas = signal(false);
  readonly tarjetasArchivadasFiltradas = computed(() => {
    const q = this.buscarArchivado().trim().toLocaleLowerCase();
    return this.archivadasTarjeta().filter(t => `${t.titulo} ${t.lista}`.toLocaleLowerCase().includes(q));
  });
  readonly listasArchivadasFiltradas = computed(() => {
    const q = this.buscarArchivado().trim().toLocaleLowerCase();
    return this.archivadasLista().filter(l => l.nombre.toLocaleLowerCase().includes(q));
  });
  readonly mostrarLimite = signal<Lista | null>(null);
  readonly limiteValor = signal<string>('');
  readonly mostrarCrearTarjeta = signal<Lista | null>(null);
  readonly nuevaTarjetaTitulo = signal('');
  readonly nuevaTarjetaDesc = signal('');
  readonly mostrarNuevaLista = signal(false);
  readonly nuevaListaNombre = signal('');
  readonly tarjetaAbierta = signal<Tarjeta | null>(null);
  readonly inicioEdicion=signal('');
  readonly vencimientoEdicion=signal('');
  readonly avisoEdicion=signal('');
  readonly opcionesAviso=[{valor:'',texto:'Sin recordatorio'},{valor:'0',texto:'Al vencer'},{valor:'5',texto:'5 minutos antes'},{valor:'15',texto:'15 minutos antes'},{valor:'30',texto:'30 minutos antes'},{valor:'60',texto:'1 hora antes'},{valor:'120',texto:'2 horas antes'},{valor:'1440',texto:'1 día antes'},{valor:'2880',texto:'2 días antes'},{valor:'10080',texto:'1 semana antes'}];
  readonly relojAvisos=signal(Date.now());
  readonly mostrarAvisos=signal(false);
  readonly avisos= computed(()=>this.listas().flatMap(l=>this.store.tarjetasDeLista(l.id)).filter(t=>avisoActivo(t.fechaVencimiento,t.recordatorioMinutos,this.relojAvisos(),this.completa(t))).sort((a,b)=>Date.parse(a.fechaVencimiento!.includes('T')?a.fechaVencimiento!:aFechaLocal(a.fechaVencimiento))-Date.parse(b.fechaVencimiento!.includes('T')?b.fechaVencimiento!:aFechaLocal(b.fechaVencimiento))));
  readonly errorFechas=computed(()=>{
    const inicio=this.inicioEdicion(), fin=this.vencimientoEdicion();
    if ((inicio && !aInstante(inicio)) || (fin && !aInstante(fin))) return 'Fecha inválida.';
    if (inicio && fin && new Date(inicio)>new Date(fin)) return 'El inicio no puede ser posterior al vencimiento.';
    if (this.avisoEdicion()!=='' && !fin) return 'El recordatorio requiere vencimiento.';
    return '';
  });
  private prepararFechas(t:Tarjeta):void {
    this.inicioEdicion.set(aFechaLocal(t.fechaInicio)); this.vencimientoEdicion.set(aFechaLocal(t.fechaVencimiento));
    this.avisoEdicion.set(t.recordatorioMinutos==null?'':String(t.recordatorioMinutos));
  }
  async guardarPlanificacion():Promise<void> {
    const t=this.tarjetaAbierta(); if (!t||!this.puedeEditar()||this.errorFechas()) return;
    const datos={fechaInicio:aInstante(this.inicioEdicion()),fechaVencimiento:aInstante(this.vencimientoEdicion()),recordatorioMinutos:this.avisoEdicion()===''?null:Number(this.avisoEdicion())};
    if (this.faseApi) { if(await this.cambiarTarjeta(()=>this.api.actualizarTarjeta(Number(t.id),datos))) {const actual=this.tarjetaAbierta();if(actual)this.prepararFechas(actual);this.store.mostrarToast('Planificación guardada.');} }
    else { this.store.actualizarTarjeta(t.id,datos,{registrarHistorial:true}); this.refrescarTarjetaAbierta(); }
  }
  readonly cargandoTarjeta = signal(false);
  readonly tituloEdicion = signal('');
  readonly descripcionEdicion = signal('');
  readonly copiarDestino = signal('');
  readonly copiarTitulo = signal('');
  readonly etiquetaNuevaNombre = signal('');
  readonly etiquetaNuevaColor = signal('#3B82F6');
  readonly mostrarPlanificador = signal(false);
  readonly ocultarCompletados = signal(false);
  readonly ocultarComentarios = signal(false);
  readonly checklistLote = computed(() => this.checklistText().split(/\r?\n/).map(t => t.replace(/^\s*(?:[-*•]\s+|\d+[.)]\s+|\[.\]\s*)/, '').trim()).filter(Boolean));
  readonly loteValido = computed(() => this.checklistLote().length > 0 && this.checklistLote().length <= 50 && this.checklistLote().every(t => t.length <= 300));
  readonly agenda = computed(() => this.listas().flatMap(l => this.store.tarjetasDeLista(l.id)).filter(t => !!t.fechaVencimiento).sort((a,b) => Date.parse(a.fechaVencimiento!.includes('T')?a.fechaVencimiento!:aFechaLocal(a.fechaVencimiento))-Date.parse(b.fechaVencimiento!.includes('T')?b.fechaVencimiento!:aFechaLocal(b.fechaVencimiento)) || a.titulo.localeCompare(b.titulo)));
  readonly cargandoHistorial = signal(false);
  readonly errorHistorial = signal(false);
  readonly mostrarMiembros = signal(false);
  readonly mostrarHistorial = signal(false);
  readonly editandoNombre = signal(false);
  readonly nombreEdit = signal('');
  readonly inviteEmail = signal('');
  readonly inviteRol = signal<RolMiembro>('miembro');
  readonly inviteError = signal<string | null>(null);
  readonly inviteStatus=signal('');readonly pendientesInvitacion=signal<InvitacionPendiente[]>([]);readonly pendientesVisibles=signal(false);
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
    return !!(f.texto || f.responsableId != null || f.etiquetaId || f.vencimiento || f.cumplimiento);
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
    // Native dialogs provide modal focus, Escape and inert background.
    effect(() => {
      const panel = this.panelArchivados()?.nativeElement;
      const abierto = this.mostrarArchivadas();
      if (panel && abierto && !panel.open) panel.showModal();
      else if (panel && !abierto && panel.open) panel.close();
    });
    effect(() => {
      const panel = this.panelMenuTablero()?.nativeElement;
      const abierto = this.mostrarMenuTablero();
      if (panel && abierto && !panel.open) panel.showModal();
      else if (panel && !abierto && panel.open) panel.close();
    });
    const vistos=new Set<string>();
    effect(()=>{const u=this.store.sesion();if(!u||this.cargando()||this.errorCarga()||this.tablero()?.archivado)return;for(const t of this.avisos()){if(!t.responsableIds.includes(u.id))continue;const k=`${u.id}:${t.id}:${t.fechaVencimiento}:${t.recordatorioMinutos}`;if(!vistos.has(k)){vistos.add(k);notificarDispositivo(u.id,`Recordatorio: ${t.titulo}`,k);}}});
    const interval=setInterval(()=>this.relojAvisos.set(Date.now()),15000);
    inject(DestroyRef).onDestroy(()=>clearInterval(interval));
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
    const d = new Date(fecha.includes('T') ? fecha : fecha + 'T12:00:00');
    return fecha.includes('T') ? d.toLocaleString('es-CO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : d.toLocaleDateString('es-CO', {day:'numeric',month:'short'});
  }

  esVencida(tarjeta: Tarjeta): boolean {
    this.relojAvisos(); // recalcula el estado al avanzar el reloj
    return !this.completa(tarjeta) && this.store.estadoVencimiento(tarjeta.fechaVencimiento) === 'vencida';
  }

  completa(tarjeta: Tarjeta): boolean { return tarjetaCumplida(tarjeta); }
  readonly listaFinal=computed(()=>{const id=this.tablero()?.listaFinalId; return this.listas().find(l=>Number(l.id)===id)??null;});
  readonly pendientesFinal=computed(()=>{const l=this.listaFinal();return l?this.listas().flatMap(x=>this.store.tarjetasDeLista(x.id)).filter(t=>t.listaId!==l.id&&this.completa(t)):[];});
  readonly mostrarCumplidas=signal(false);
  async definirListaFinal(valor:string) {if(!this.puedeGestionar()||!this.faseApi)return; await this.operar(()=>this.api.definirListaFinal(this.tableroId(),valor?Number(valor):null));}
  async cambiarCumplimiento(t:Tarjeta) {
    if(!this.puedeEditar()||this.ocupado()||this.cargandoTarjeta()||this.errorCarga()||!this.faseApi)return;
    const estado=!this.completa(t);
    const token=localStorage.getItem('workboard_token');this.ocupado.set(true);
    try {
      const r=await firstValueFrom(this.api.actualizarTarjeta(Number(t.id),{cumplidaManual:estado})) as {cumplidaManual:boolean|null};
      if(!token||localStorage.getItem('workboard_token')!==token)return;
      this.store.tarjetas.update(ts=>ts.map(x=>x.id===t.id?{...x,cumplidaManual:r.cumplidaManual}:x));
      if(this.tarjetaAbierta()?.id===t.id)this.tarjetaAbierta.update(x=>x?{...x,cumplidaManual:r.cumplidaManual}:null);
      if(estado&&this.store.sesion())notificarDispositivo(this.store.sesion()!.id,'Tarjeta cumplida: '+t.titulo,'cumplida-'+t.id);
      this.store.mostrarToast(estado?(this.listaFinal()?'Tarjeta cumplida. Puedes enviarla a la lista final.':'Tarjeta cumplida. Un administrador puede definir la lista final.'):'Tarjeta reabierta.');
    } catch(e) {const m=(e as {error?:{message?:unknown}})?.error?.message;this.store.mostrarToast(typeof m==='string'?m:'No se pudo actualizar la tarjeta.');}
    finally{this.ocupado.set(false);}
  }
  async enviarFinal(t:Tarjeta) {
    const l=this.listaFinal(); if(!l||!this.completa(t)||t.listaId===l.id||!this.puedeEditar()||!this.faseApi)return;
    if(await this.operar(()=>this.api.moverTarjeta(Number(t.id),Number(l.id)))) {if(this.tarjetaAbierta()?.id===t.id)await this.cargarDetalleTarjeta(t.id);this.store.mostrarToast('Tarjeta enviada a '+l.nombre);}
  }
  setCumplimiento(value: string): void { this.filtros.update(f => ({ ...f, cumplimiento: (value || null) as FiltrosTablero['cumplimiento'] })); }
  colorEtiqueta(color: string): string | null { return esColorListaValido(color) ? color : null; }
  textoEtiqueta(color: string): string | null { return esColorListaValido(color) ? textoSobreColorLista(color) : null; }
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

  toggleMenuLista(id: string, event: MouseEvent): void {
    if (this.menuListaId() === id) { this.cerrarMenuLista(); return; }
    this.menuTarjetaId.set(null);
    if (!this.posicionarMenu(event)) return;
    this.menuListaId.set(id);
    this.enfocarMenuFlotante();
  }

  toggleMenuTarjeta(id: string, event: MouseEvent): void {
    if (this.menuTarjetaId() === id) { this.cerrarMenuListaConFoco(); return; }
    this.menuListaId.set(null);
    if (!this.posicionarMenu(event)) return;
    this.menuTarjetaId.set(id);
    this.enfocarMenuFlotante();
  }

  private posicionarMenu(event: MouseEvent): boolean {
    const boton = event.currentTarget;
    if (!(boton instanceof HTMLElement)) return false;
    this.botonMenuLista = boton;
    const rect = boton.getBoundingClientRect();
    const margen = 8;
    const ancho = Math.min(270, window.innerWidth - margen * 2);
    const abajo = Math.max(0, window.innerHeight - rect.bottom - margen * 2);
    const arriba = Math.max(0, rect.top - margen * 2);
    const abrirArriba = abajo < 380 && arriba > abajo;
    this.menuListaPosicion.set({
      left: Math.max(margen, Math.min(rect.right - ancho, window.innerWidth - ancho - margen)),
      top: abrirArriba ? null : rect.bottom + margen,
      bottom: abrirArriba ? window.innerHeight - rect.top + margen : null,
      maxHeight: Math.min(480, abrirArriba ? arriba : abajo),
    });
    return true;
  }

  private enfocarMenuFlotante(): void {
    requestAnimationFrame(() => {
      if (this.menuListaId() || this.menuTarjetaId()) document.querySelector<HTMLButtonElement>('.wb-menu-flotante button')?.focus({preventScroll:true});
    });
  }

  cerrarMenuListaConFoco(): void {
    this.cerrarMenuLista();
    this.botonMenuLista?.focus({preventScroll:true});
  }

  @HostListener('window:resize')
  @HostListener('window:scroll')
  cerrarMenuLista(): void {
    this.menuListaId.set(null);
    this.menuTarjetaId.set(null);
  }

  abrirMenuTablero(): void {
    this.cerrarMenuLista();
    this.menuTableroSeccion.set('principal');
    this.mostrarMenuTablero.set(true);
  }

  cerrarMenuTablero(): void {
    this.mostrarMenuTablero.set(false);
    this.panelMenuTablero()?.nativeElement.close();
  }

  cerrarArchivadas(): void {
    if (this.ocupado()) return;
    this.mostrarArchivadas.set(false);
    this.panelArchivados()?.nativeElement.close();
  }

  colorLista(lista: Lista): string {
    return normalizarColorLista(lista.color);
  }

  listaPersonalizada(lista: Lista): boolean {
    return this.colorLista(lista) !== COLOR_LISTA_PREDETERMINADO;
  }

  textoColor(color: string): string {
    return textoSobreColorLista(color);
  }

  abrirColorLista(lista: Lista): void {
    if (!this.puedeGestionar() || this.ocupado() || this.tablero()?.archivado || lista.archivada) return;
    this.menuListaId.set(null);
    this.colorEdicion.set(this.colorLista(lista));
    this.errorColor.set(null);
    this.mostrarColorLista.set(lista);
  }

  seleccionarColor(color: string): void {
    if (this.ocupado()) return;
    this.colorEdicion.set(color);
    this.errorColor.set(null);
  }

  restablecerColor(): void {
    this.seleccionarColor(COLOR_LISTA_PREDETERMINADO);
  }

  cerrarColorLista(): void {
    if (!this.ocupado()) this.mostrarColorLista.set(null);
  }

  async guardarColorLista(): Promise<void> {
    const objetivo = this.mostrarColorLista();
    if (!objetivo || !this.puedeGestionar() || this.ocupado() || this.cargando() || this.errorCarga() || this.tablero()?.archivado) return;
    if (!this.colorValido()) {
      this.errorColor.set('Ingresa un color hexadecimal válido con formato #RRGGBB.');
      return;
    }
    const lista = this.listas().find(l => l.id === objetivo.id);
    if (!lista || lista.archivada || lista.tableroId !== this.tableroId()) {
      this.errorColor.set('La lista ya no está disponible.');
      return;
    }
    const color = normalizarColorLista(this.colorEdicion());
    if (color === this.colorLista(lista)) {
      this.cerrarColorLista();
      return;
    }
    const ok = this.faseApi
      ? await this.operar(() => this.api.actualizarLista(this.tableroId(), Number(lista.id), { color }))
      : this.store.cambiarColorListaLocal(lista.id, color);
    if (ok) {
      this.cerrarColorLista();
    } else {
      this.errorColor.set(this.store.toast() ?? 'No se pudo guardar el color. Intenta nuevamente.');
    }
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
    if(this.faseApi){ this.menuListaId.set(null); const n=(await this.dialog.preguntar('Nuevo nombre de la lista',lista.nombre))?.trim(); if(n && this.puedeGestionar()) await this.operar(()=>this.api.actualizarLista(this.tableroId(),Number(lista.id),{nombre:n})); return; }
    this.menuListaId.set(null);
    const nombre = await this.dialog.preguntar('Nuevo nombre de la lista', lista.nombre);
    if (nombre) this.store.renombrarLista(lista.id, nombre);
  }

  async moverLista(lista: Lista, dir: -1 | 1): Promise<void> {
    this.cerrarMenuLista();
    if (!this.puedeGestionar()) return;
    const posicion = this.listas().findIndex(l => l.id === lista.id) + dir;
    if (posicion < 0 || posicion >= this.listas().length) return;
    if (this.faseApi) await this.operar(() => this.api.reordenarLista(this.tableroId(), Number(lista.id), posicion));
    else this.store.moverLista(lista.id, dir);
  }

  abrirAccionLista(lista: Lista, accion: 'copiar' | 'mover' | 'ordenar' | 'posicion'): void {
    if (!this.faseApi || !this.puedeGestionar() || this.ocupado() || this.tablero()?.archivado) return;
    this.cerrarMenuLista();
    this.listaAccion.set(lista);
    this.nombreCopia.set((lista.nombre + ' (copia)').slice(0,100));
    this.destinoTodas.set('');
    this.nuevaPosicion.set(this.listas().findIndex(l => l.id === lista.id));
    this.criterioOrden.set('titulo');
    this.accionLista.set(accion);
  }

  cerrarAccionLista(): void {
    if (!this.ocupado()) { this.accionLista.set(null); this.listaAccion.set(null); }
  }

  async ejecutarAccionLista(): Promise<void> {
    const lista = this.listaAccion();
    const accion = this.accionLista();
    if (!lista || !accion || !this.puedeGestionar() || !this.listas().some(l => l.id === lista.id)) return;
    const id = Number(lista.id), tableroId = this.tableroId();
    let ok = false;
    if (accion === 'copiar') {
      const nombre = this.nombreCopia().trim();
      if (!nombre || nombre.length > 100) return;
      ok = await this.operar(() => this.api.copiarLista(tableroId, id, nombre));
    } else if (accion === 'mover') {
      const destino = this.listas().find(l => l.id === this.destinoTodas() && l.id !== lista.id);
      if (!destino || !await this.dialog.confirmar('¿Mover todas las tarjetas a «' + destino.nombre + '»?')) return;
      ok = await this.operar(() => this.api.moverTodasTarjetas(tableroId, id, Number(destino.id)));
    } else if (accion === 'ordenar') {
      ok = await this.operar(() => this.api.ordenarTarjetas(tableroId, id, this.criterioOrden()));
    } else {
      const pos = Number(this.nuevaPosicion());
      if (!Number.isInteger(pos) || pos < 0 || pos >= this.listas().length) return;
      ok = await this.operar(() => this.api.reordenarLista(tableroId, id, pos));
    }
    if (ok) this.cerrarAccionLista();
  }

  async abrirArchivadas(pestana?: 'tarjetas' | 'listas'): Promise<void> {
    if (!this.faseApi || !this.puedeEditar() || this.cargandoArchivadas() || this.tablero()?.archivado) return;
    this.cerrarMenuLista();
    this.cerrarMenuTablero();
    if (!this.mostrarArchivadas()) {
      this.buscarArchivado.set('');
      this.mensajeArchivados.set('');
      this.pestanaArchivados.set('tarjetas');
    }
    if (pestana) this.pestanaArchivados.set(pestana === 'listas' && !this.puedeGestionar() ? 'tarjetas' : pestana);
    this.mostrarArchivadas.set(true);
    this.cargandoArchivadas.set(true);
    this.errorArchivadas.set(false);
    try {const [t,l]=await Promise.all([firstValueFrom(this.api.tarjetasArchivadas(this.tableroId())),this.puedeGestionar()?firstValueFrom(this.api.listasArchivadas(this.tableroId())):Promise.resolve([])]);this.archivadasTarjeta.set(t);this.archivadasLista.set(l);}
    catch { this.archivadasLista.set([]);this.archivadasTarjeta.set([]); this.errorArchivadas.set(true); }
    finally { this.cargandoArchivadas.set(false); }
  }

  async renombrarTarjetaRapida(t:Tarjeta):Promise<void>{
    if(!this.faseApi||!this.puedeEditar()||this.ocupado())return;
    const titulo=(await this.dialog.preguntar('Editar título de tarjeta',t.titulo))?.trim();
    if(titulo&&titulo.length>200){this.store.mostrarToast('El título no puede superar 200 caracteres.');return;}
    if(titulo&&titulo!==t.titulo)await this.operar(()=>this.api.actualizarTarjeta(Number(t.id),{titulo}));
  }
  async archivarTarjeta(t: Tarjeta): Promise<void> {
    if (!this.faseApi || !this.puedeEditar() || this.ocupado() || this.cargandoTarjeta()) return;
    if (!await this.dialog.confirmar('¿Archivar «' + t.titulo + '»? Podrás restaurarla desde Elementos archivados mientras no se haya eliminado. Si la limpieza automática está activa, caduca a los 30 días.')) return;
    if (await this.operar(() => this.api.cambiarArchivoTarjeta(this.tableroId(), Number(t.id), 'archivar'))) {
      if (this.tarjetaAbierta()?.id === t.id) this.cerrarTarjeta();
      await this.abrirArchivadas('tarjetas');
      this.mensajeArchivados.set('Tarjeta archivada. Puedes restaurarla desde este panel.');
    }
  }

  async gestionarTarjetaArchivada(id: number, accion: 'restaurar' | 'purgar'): Promise<void> {
    if (!this.puedeEditar() || this.ocupado() || this.cargandoArchivadas() || (accion === 'purgar' && !this.puedeGestionar())) return;
    if (accion === 'purgar' && !await this.dialog.confirmar('¿Eliminar definitivamente esta tarjeta? No podrás recuperarla desde WorkBoard.')) return;
    this.mensajeArchivados.set('');
    if (await this.operar(() => this.api.cambiarArchivoTarjeta(this.tableroId(), id, accion))) {
      await this.abrirArchivadas();
      this.mensajeArchivados.set(accion === 'restaurar' ? 'Tarjeta restaurada en su lista original.' : 'Tarjeta eliminada definitivamente de WorkBoard.');
    } else this.mensajeArchivados.set(this.store.toast() || 'No se pudo completar la acción.');
  }

  async eliminarListaDefinitiva(id: number): Promise<void> {
    if (!this.puedeGestionar() || this.ocupado() || this.cargandoArchivadas() || !await this.dialog.confirmar('¿Eliminar definitivamente la lista y todas sus tarjetas? No podrán recuperarse desde WorkBoard.')) return;
    this.mensajeArchivados.set('');
    if (await this.operar(() => this.api.purgarLista(this.tableroId(), id))) {
      await this.abrirArchivadas();
      this.mensajeArchivados.set('Lista y tarjetas eliminadas definitivamente de WorkBoard.');
    } else this.mensajeArchivados.set(this.store.toast() || 'No se pudo eliminar la lista.');
  }

  async recuperarLista(id: number): Promise<void> {
    if (!this.puedeGestionar() || this.ocupado() || this.cargandoArchivadas()) return;
    this.mensajeArchivados.set('');
    if (await this.operar(() => this.api.restaurarLista(this.tableroId(), id))) {
      await this.abrirArchivadas();
      this.mensajeArchivados.set('Lista restaurada. Sus tarjetas no archivadas vuelven al tablero.');
    } else this.mensajeArchivados.set(this.store.toast() || 'No se pudo restaurar la lista.');
  }

  async archivarLista(lista: Lista): Promise<void> {
    if (this.faseApi) {
      this.cerrarMenuLista();
      if (this.puedeGestionar() && !this.ocupado() && await this.dialog.confirmar('¿Archivar esta lista y ocultar sus tarjetas? Podrás restaurarla mientras no se haya eliminado. Si la limpieza automática está activa, la lista y sus tarjetas caducan a los 30 días.')) {
        if (await this.operar(() => this.api.archivarLista(this.tableroId(), Number(lista.id)))) {
          await this.abrirArchivadas('listas');
          this.mensajeArchivados.set('Lista archivada. Puedes restaurarla desde este panel.');
        }
      }
      return;
    }
    this.menuListaId.set(null);
    this.store.archivarLista(lista.id);
  }

  abrirCrearTarjeta(lista: Lista): void {
    if (!this.puedeEditar() || this.limiteAlcanzado(lista)) return;
    this.cerrarMenuLista();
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

  async abrirTarjeta(tarjeta: Tarjeta, seccion: 'detalle' | 'etiquetas' | 'miembros' | 'fechas' | 'mover' | 'copiar' = 'detalle'): Promise<void> {
    if (this.ocupado() || this.cargandoTarjeta()) return;
    this.cerrarMenuLista();
    this.seccionTarjeta.set(seccion);
    this.tarjetaAbierta.set({ ...tarjeta, checklist: [...tarjeta.checklist], comentarios: [...tarjeta.comentarios] });
    this.prepararFechas(tarjeta);
    this.tituloEdicion.set(tarjeta.titulo);
    this.descripcionEdicion.set(tarjeta.descripcion);
    this.checklistText.set(''); this.commentText.set(''); this.ocultarCompletados.set(false); this.ocultarComentarios.set(false);
    this.copiarDestino.set(tarjeta.listaId); this.copiarTitulo.set((tarjeta.titulo + ' (copia)').slice(0,200));
    if (this.faseApi) {
      if (!await this.cargarDetalleTarjeta(tarjeta.id)) this.cerrarTarjeta();
      else if (this.tarjetaAbierta()?.id === tarjeta.id) {
        this.prepararFechas(this.tarjetaAbierta()!);
        this.tituloEdicion.set(this.tarjetaAbierta()!.titulo);
        this.descripcionEdicion.set(this.tarjetaAbierta()!.descripcion);
      }
    }
    if (seccion !== 'detalle') {
      requestAnimationFrame(() => {
        if (this.tarjetaAbierta()?.id !== tarjeta.id) return;
        const destino = document.getElementById('wb-seccion-' + seccion);
        destino?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        destino?.focus({ preventScroll: true });
      });
    }
  }

  cerrarTarjeta(): void { if (!this.ocupado()) { this.tarjetaAbierta.set(null); this.seccionTarjeta.set('detalle'); } }

  private async cargarDetalleTarjeta(id: string): Promise<boolean> {
    this.cargandoTarjeta.set(true);
    const token = localStorage.getItem('workboard_token');
    type Persona = { id:number; nombre:string; email:string };
    type Detalle = { id:number; tableroId:number; listaId:number; titulo:string; descripcion:string|null; fechaVencimiento:string|null; fechaInicio?:string|null; vencimientoConHora?:boolean; recordatorioMinutos?:number|null; cumplidaManual?:boolean|null; orden:number; responsables:Persona[]; etiquetas:{id:number}[]; checklist:{id:number;texto:string;hecho:boolean;orden:number}[]; comentarios:{id:number;texto:string;creadoEn:string;autor:Persona}[] };
    try {
      const d = await firstValueFrom(this.api.detalleTarjeta(Number(id))) as Detalle;
      if (localStorage.getItem('workboard_token') !== token || this.tarjetaAbierta()?.id !== id || d.tableroId !== this.tableroId()) return false;
      const users = new Map(this.store.usuarios().map(u => [u.id,u]));
      for (const p of [...d.responsables,...d.comentarios.map(c=>c.autor)]) if (!users.has(p.id)) users.set(p.id,{...p,iniciales:p.nombre.split(/\s+/).slice(0,2).map(n=>n[0]??'').join('').toUpperCase(),color:'#2563eb'});
      this.store.usuarios.set([...users.values()]);
      const t: Tarjeta = {id:String(d.id),listaId:String(d.listaId),titulo:d.titulo,descripcion:d.descripcion??'',fechaVencimiento:d.vencimientoConHora?d.fechaVencimiento:d.fechaVencimiento?.slice(0,10)??null,fechaInicio:d.fechaInicio??null,recordatorioMinutos:d.recordatorioMinutos??null,cumplidaManual:d.cumplidaManual??null,orden:d.orden,responsableIds:d.responsables.map(p=>p.id),etiquetaIds:d.etiquetas.map(e=>String(e.id)),checklist:[...d.checklist].sort((a,b)=>a.orden-b.orden).map(c=>({id:String(c.id),texto:c.texto,hecho:c.hecho})),comentarios:d.comentarios.map(c=>({id:String(c.id),autorId:c.autor.id,texto:c.texto,creadoEn:c.creadoEn})),totalComentarios:d.comentarios.length};
      this.tarjetaAbierta.set(t);
      this.store.tarjetas.update(ts=>ts.map(x=>x.id===id?t:x));
      return true;
    } catch { this.store.mostrarToast('No se pudo cargar la tarjeta.'); return false; }
    finally { this.cargandoTarjeta.set(false); }
  }

  refrescarTarjetaAbierta(): void {
    const id = this.tarjetaAbierta()?.id;
    if (!id) return;
    const fresh = this.store.tarjetas().find(t => t.id === id);
    if (fresh) this.tarjetaAbierta.set({ ...fresh });
  }

  private async cambiarTarjeta(accion:()=>import('rxjs').Observable<unknown>,recargarTablero=false): Promise<boolean> {
    const t = this.tarjetaAbierta();
    if (!t || !this.puedeEditar() || this.ocupado() || this.cargandoTarjeta() || this.cargando() || this.errorCarga()) return false;
    this.ocupado.set(true);
    try {
      if(recargarTablero) {
        if(!await this.store.operarInterior(this.tableroId(),accion)) return false;
      } else {
        try {await firstValueFrom(accion());} catch(e) {const m=(e as {error?:{message?:unknown}})?.error?.message;this.store.mostrarToast(Array.isArray(m)?m.join(' '):typeof m==='string'?m:'No se pudo guardar el cambio.');return false;}
      }
      if (!await this.cargarDetalleTarjeta(t.id)) this.store.mostrarToast('Cambio guardado. Cierra y vuelve a abrir la tarjeta.');
      return true;
    } finally { this.ocupado.set(false); }
  }

  async guardarEdicionTarjeta(): Promise<void> {
    const t=this.tarjetaAbierta(); const titulo=this.tituloEdicion().trim(); const descripcion=this.descripcionEdicion();
    if (!t || !this.puedeEditar() || !titulo || titulo.length>200 || descripcion.length>5000) return;
    if(this.faseApi) { if(await this.cambiarTarjeta(()=>this.api.actualizarTarjeta(Number(t.id),{titulo,descripcion}))) this.store.mostrarToast('Tarjeta guardada.'); }
    else { this.store.actualizarTarjeta(t.id,{titulo,descripcion},{registrarHistorial:true}); this.refrescarTarjetaAbierta(); }
  }

  async moverTarjetaSelect(listaId: string): Promise<void> {
    const t=this.tarjetaAbierta(); if(!t || !listaId || t.listaId===listaId || !this.puedeEditar()) return;
    if(this.faseApi) await this.cambiarTarjeta(()=>this.api.moverTarjeta(Number(t.id),Number(listaId)),true);
    else { this.store.moverTarjeta(t.id,listaId); this.refrescarTarjetaAbierta(); }
  }

  async toggleCheck(itemId: string): Promise<void> {
    const t=this.tarjetaAbierta(); const item=t?.checklist.find(i=>i.id===itemId); if(!t || !item || !this.puedeEditar()) return;
    if(this.faseApi) {const antes=this.completa(t); if(await this.cambiarTarjeta(()=>this.api.actualizarChecklist(Number(t.id),Number(itemId),{hecho:!item.hecho})) && !antes && this.tarjetaAbierta() && this.completa(this.tarjetaAbierta()!)){this.store.mostrarToast('Checklist completo: tarjeta cumplida. Puedes enviarla a la lista final.');const u=this.store.sesion();if(u)notificarDispositivo(u.id,'Checklist completo: '+t.titulo,'cumplida-'+t.id);}}
    else {this.store.toggleChecklist(t.id,itemId);this.refrescarTarjetaAbierta();}
  }

  async addCheck(): Promise<void> {
    const t=this.tarjetaAbierta(); if(!t || !this.loteValido() || !this.puedeEditar()) return;
    const textos=this.checklistLote();
    if(this.faseApi) { if(await this.cambiarTarjeta(()=>this.api.crearChecklistLote(Number(t.id),textos))) this.checklistText.set(''); }
    else { for(const texto of textos) this.store.agregarChecklistItem(t.id,texto); this.checklistText.set(''); this.refrescarTarjetaAbierta(); }
  }

  async editarCheck(itemId: string): Promise<void> {
    const t=this.tarjetaAbierta(); const item=t?.checklist.find(i=>i.id===itemId); if(!t || !item || !this.puedeEditar() || !this.faseApi) return;
    const texto=(await this.dialog.preguntar('Editar subtarea',item.texto))?.trim(); if(!texto || texto.length>300) return;
    await this.cambiarTarjeta(()=>this.api.actualizarChecklist(Number(t.id),Number(itemId),{texto}));
  }

  async eliminarCheck(itemId:string): Promise<void> {
    const t=this.tarjetaAbierta(); if(!t || !this.puedeEditar() || !this.faseApi || !await this.dialog.confirmar('¿Eliminar esta subtarea?')) return;
    await this.cambiarTarjeta(()=>this.api.eliminarChecklist(Number(t.id),Number(itemId)));
  }

  async addComment(): Promise<void> {
    const t=this.tarjetaAbierta(); const texto=this.commentText().trim(); if(!t || !texto || texto.length>2000 || !this.puedeEditar()) return;
    if(this.faseApi) { if(await this.cambiarTarjeta(()=>this.api.crearComentario(Number(t.id),texto))) this.commentText.set(''); }
    else { this.store.agregarComentario(t.id,texto); this.commentText.set(''); this.refrescarTarjetaAbierta(); }
  }

  async alternarResponsable(usuarioId:number): Promise<void> {
    const t=this.tarjetaAbierta(); if(!t || !this.puedeEditar()) return;
    const ids=t.responsableIds.includes(usuarioId)?t.responsableIds.filter(id=>id!==usuarioId):[...t.responsableIds,usuarioId];
    if(this.faseApi) await this.cambiarTarjeta(()=>this.api.asignarResponsables(Number(t.id),ids));
    else {this.store.alternarResponsable(t.id,usuarioId);this.refrescarTarjetaAbierta();}
  }

  async alternarEtiqueta(etiquetaId:string): Promise<void> {
    const t=this.tarjetaAbierta(); if(!t || !this.puedeEditar()) return;
    const ids=t.etiquetaIds.includes(etiquetaId)?t.etiquetaIds.filter(id=>id!==etiquetaId):[...t.etiquetaIds,etiquetaId];
    if(this.faseApi) await this.cambiarTarjeta(()=>this.api.asignarEtiquetas(Number(t.id),ids.map(Number)));
    else {this.store.alternarEtiqueta(t.id,etiquetaId);this.refrescarTarjetaAbierta();}
  }

  async crearEtiquetaNueva(): Promise<void> {
    const nombre=this.etiquetaNuevaNombre().trim(), color=this.etiquetaNuevaColor();
    if(!this.faseApi || !this.puedeEditar() || !nombre || nombre.length>50 || !esColorListaValido(color)) return;
    if(await this.cambiarTarjeta(()=>this.api.crearEtiqueta(this.tableroId(),nombre,color),true)) { this.etiquetaNuevaNombre.set(''); this.store.mostrarToast('Etiqueta creada. Selecciónala para asignarla.'); }
  }

  async cambiarFecha(fecha:string): Promise<void> {
    const t=this.tarjetaAbierta(); if(!t || !this.puedeEditar()) return;
    if(this.faseApi) await this.cambiarTarjeta(()=>this.api.actualizarTarjeta(Number(t.id),{fechaVencimiento:fecha || null}));
    else {this.store.definirFechaVencimiento(t.id,fecha||null);this.refrescarTarjetaAbierta();}
  }

  async copiarTarjeta(): Promise<void> {
    const t=this.tarjetaAbierta(), destino=this.copiarDestino(), titulo=this.copiarTitulo().trim();
    if(!t || !this.faseApi || !this.puedeEditar() || !destino || !titulo || titulo.length>200) return;
    if(await this.cambiarTarjeta(()=>this.api.copiarTarjeta(Number(t.id),Number(destino),titulo),true)) this.store.mostrarToast('Tarjeta copiada con checklist sin completar.');
  }

  async abrirHistorial(): Promise<void> {
    this.mostrarHistorial.set(true);
    if (!this.faseApi || this.cargandoHistorial()) return;
    this.cargandoHistorial.set(true);this.errorHistorial.set(false);
    const token=localStorage.getItem('workboard_token');
    try {
      const items=await firstValueFrom(this.api.historial(this.tableroId())) as {id:number;texto:string;creadoEn:string;actor:{id:number;nombre:string}}[];
      if(localStorage.getItem('workboard_token')!==token) return;
      const hoy=new Date(); hoy.setHours(0,0,0,0); const ayer=new Date(hoy);ayer.setDate(ayer.getDate()-1);
      const eventos:EventoHistorial[]=items.map(e=>({id:String(e.id),tableroId:this.tableroId(),actorId:e.actor.id,actorNombre:e.actor.nombre,texto:e.texto,creadoEn:e.creadoEn,grupo:new Date(e.creadoEn)>=hoy?'hoy':new Date(e.creadoEn)>=ayer?'ayer':'anteriores'}));
      this.store.historial.update(h=>[...h.filter(e=>e.tableroId!==this.tableroId()),...eventos]);
    } catch {this.errorHistorial.set(true);}
    finally {this.cargandoHistorial.set(false);}
  }

  eventosGrupo(grupo:string):EventoHistorial[] {return this.historialTablero().filter(h=>h.grupo===grupo);}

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
    if(this.faseApi){
      event.preventDefault(); const id=event.dataTransfer?.getData('text/plain')||this.draggingId(); this.onDragEnd();
      if(!id || !this.puedeEditar() || !this.store.tarjetas().some(t=>t.id===id)) return;
      const nodo=(event.target instanceof Element)?event.target.closest('[data-tarjeta-id]'):null;
      let posicion:number|undefined;
      if(nodo && !this.hayFiltros()) {
        const objetivo=nodo.getAttribute('data-tarjeta-id'); if(objetivo===id) return;
        const restantes=this.store.tarjetasDeLista(lista.id).filter(t=>t.id!==id);
        const indice=restantes.findIndex(t=>t.id===objetivo);
        if(indice>=0){ const rect=nodo.getBoundingClientRect();posicion=indice+(event.clientY>rect.top+rect.height/2?1:0); }
      }
      await this.operar(()=>this.api.moverTarjeta(Number(id),Number(lista.id),posicion)); return;
    }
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

  async guardarNombre(): Promise<void> {
    if (this.faseApi) { if(this.puedeGestionar() && this.nombreEdit().trim() && await this.operar(()=>this.api.renombrarTablero(this.tableroId(),this.nombreEdit().trim()))) this.editandoNombre.set(false); return; }
    this.store.renombrarTablero(this.tableroId(), this.nombreEdit());
    this.editandoNombre.set(false);
  }

  async archivarTablero(): Promise<void> {
    if (this.faseApi) { if(this.puedeGestionar() && await this.dialog.confirmar('¿Archivar este tablero?') && await this.operar(()=>this.api.archivarTablero(this.tableroId()))) void this.router.navigateByUrl('/tableros'); return; }
    if (!await this.dialog.confirmar('¿Archivar este tablero?')) return;
    this.store.archivarTablero(this.tableroId());
    void this.router.navigateByUrl('/tableros');
  }

  private errorInvitacion(e:unknown):string {const m=(e as {error?:{message?:unknown}})?.error?.message;return Array.isArray(m)?m.join(' '):typeof m==='string'?m:'No se pudo completar la invitación.';}
  async invitarCorreo():Promise<void>{
    if(!this.faseApi||!this.puedeGestionar()||this.ocupado()||!this.inviteEmail().trim())return;
    this.ocupado.set(true);this.inviteError.set(null);this.inviteStatus.set('');
    try{const r=await firstValueFrom(this.api.invitarPorCorreo(this.tableroId(),this.inviteEmail().trim(),this.inviteRol()));this.inviteEmail.set('');this.inviteStatus.set(r.mensaje);await this.cargarInvitaciones();}
    catch(e){this.inviteError.set(this.errorInvitacion(e));}finally{this.ocupado.set(false);}
  }
  async cargarInvitaciones():Promise<void>{if(!this.faseApi||!this.puedeGestionar())return;try{this.pendientesInvitacion.set(await firstValueFrom(this.api.invitacionesPendientes(this.tableroId())));this.pendientesVisibles.set(true);}catch(e){this.inviteError.set(this.errorInvitacion(e));}}
  async cancelarInvitacion(id:string):Promise<void>{if(!this.puedeGestionar()||this.ocupado())return;this.ocupado.set(true);try{await firstValueFrom(this.api.cancelarInvitacion(this.tableroId(),id));await this.cargarInvitaciones();}catch(e){this.inviteError.set(this.errorInvitacion(e));}finally{this.ocupado.set(false);}}
  async invitar(): Promise<void> {
    if (this.faseApi) { if(this.puedeGestionar() && this.inviteEmail().trim() && await this.operar(()=>this.api.invitarMiembro(this.tableroId(),this.inviteEmail().trim(),this.inviteRol()))) {this.inviteEmail.set('');this.inviteError.set(null);} return; }
    const result = this.store.invitarMiembro(this.tableroId(), this.inviteEmail(), this.inviteRol());
    if (!result.ok) {
      this.inviteError.set(result.error);
      return;
    }
    this.inviteError.set(null);
    this.inviteEmail.set('');
  }

  async cambiarRol(usuarioId: number, rol: RolMiembro): Promise<void> {
    if (this.faseApi) { if(this.puedeGestionar() && await this.operar(()=>this.api.cambiarRol(this.tableroId(),usuarioId,rol))) this.rolMenuUserId.set(null); return; }
    const result = this.store.cambiarRol(this.tableroId(), usuarioId, rol);
    if (!result.ok) this.store.mostrarToast(result.error);
    this.rolMenuUserId.set(null);
  }

  async quitar(usuarioId: number): Promise<void> {
    if (this.faseApi) { if(this.puedeGestionar() && await this.dialog.confirmar('¿Retirar a este miembro?') && await this.operar(()=>this.api.quitarMiembro(this.tableroId(),usuarioId))) {if(usuarioId===this.store.sesion()?.id) void this.router.navigateByUrl('/tableros');} return; }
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
