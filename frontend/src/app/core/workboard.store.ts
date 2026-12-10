import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { WorkboardApiService } from './api/workboard-api.service';
import { environment } from './environment';
import {
  ChecklistItem,
  tarjetaCumplida,
  COLOR_LISTA_PREDETERMINADO,
  esColorListaValido,
  normalizarColorLista,
  Comentario,
  ETIQUETAS_SEED,
  Etiqueta,
  EventoHistorial,
  FiltrosTablero,
  Lista,
  MiembroTablero,
  RolMiembro,
  Tarjeta,
  Tablero,
  Usuario,
} from './models';

const STORAGE_USER = 'workboard_user';
const STORAGE_TOKEN = 'workboard_token';

@Injectable({ providedIn: 'root' })
export class WorkboardStore {
  private readonly api = inject(WorkboardApiService);
  private readonly useApi = environment.useApi;

  readonly etiquetas = signal<Etiqueta[]>(this.useApi ? [] : ETIQUETAS_SEED);
  readonly usuarios = signal<Usuario[]>(this.useApi ? [] : [
    { id: 1, nombre: 'Laura Gómez', email: 'laura.gomez@ejemplo.com', iniciales: 'LG', color: '#16a34a' },
    { id: 2, nombre: 'Juan Pérez', email: 'juan.perez@ejemplo.com', iniciales: 'JP', color: '#2563eb' },
    { id: 3, nombre: 'Ana Ruiz', email: 'ana.ruiz@ejemplo.com', iniciales: 'AR', color: '#db2777' },
    { id: 4, nombre: 'Daniel Suárez', email: 'daniel.suarez@ejemplo.com', iniciales: 'DS', color: '#ea580c' },
    { id: 5, nombre: 'Carlos Ríos', email: 'carlos.rios@ejemplo.com', iniciales: 'CR', color: '#7c3aed' },
    { id: 6, nombre: 'María Vargas', email: 'maria.vargas@ejemplo.com', iniciales: 'MV', color: '#0891b2' },
    { id: 7, nombre: 'Karen Torres', email: 'karen.torres@ejemplo.com', iniciales: 'KT', color: '#4f46e5' },
  ]);

  readonly sesion = signal<Usuario | null>(this.useApi ? null : this.leerSesion());
  readonly tableros = signal<Tablero[]>(this.useApi ? [] : this.seedTableros());
  readonly listas = signal<Lista[]>(this.useApi ? [] : this.seedListas());
  readonly tarjetas = signal<Tarjeta[]>(this.useApi ? [] : this.seedTarjetas());
  readonly historial = signal<EventoHistorial[]>(this.useApi ? [] : this.seedHistorial());
  readonly toast = signal<string | null>(null);

  readonly autenticado = computed(() => !!this.sesion());

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  usuarioPorId(id: number): Usuario | undefined {
    return this.usuarios().find((u) => u.id === id);
  }

  tableroPorId(id: number): Tablero | undefined {
    return this.tableros().find((t) => t.id === id);
  }

  rolEnTablero(tableroId: number, usuarioId?: number): RolMiembro | null {
    const uid = usuarioId ?? this.sesion()?.id;
    if (!uid) return null;
    const tablero = this.tableroPorId(tableroId);
    return tablero?.miembros.find((m) => m.usuarioId === uid && !m.pendiente)?.rol ?? null;
  }

  /** RF-05/RF-07 / RN-03: admin y miembro trabajan tarjetas. */
  puedeEditarTarjetas(tableroId: number): boolean {
    const rol = this.rolEnTablero(tableroId);
    return rol === 'admin' || rol === 'miembro';
  }

  /** Alias legacy: editar tarjetas (no estructura del tablero). */
  puedeEditar(tableroId: number): boolean {
    return this.puedeEditarTarjetas(tableroId);
  }

  /** RF-03/RF-04/RF-08 / RN-03: solo admin gestiona miembros, listas y límites. */
  puedeGestionarEstructura(tableroId: number): boolean {
    return this.esAdmin(tableroId);
  }

  esAdmin(tableroId: number): boolean {
    return this.rolEnTablero(tableroId) === 'admin';
  }

  esObservador(tableroId: number): boolean {
    return this.rolEnTablero(tableroId) === 'observador';
  }

  listasDeTablero(tableroId: number): Lista[] {
    return this.listas()
      .filter((l) => l.tableroId === tableroId && !l.archivada)
      .sort((a, b) => a.orden - b.orden);
  }

  tarjetasDeLista(listaId: string): Tarjeta[] {
    return this.tarjetas()
      .filter((t) => t.listaId === listaId)
      .sort((a, b) => a.orden - b.orden);
  }

  filtrarTarjetas(listaId: string, filtros: FiltrosTablero): Tarjeta[] {
    return this.tarjetasDeLista(listaId).filter((t) => this.coincideFiltro(t, filtros));
  }

  async iniciarSesion(email: string, contrasena: string): Promise<{ ok: true; reto?:string } | { ok: false; error: string }> {
    if (this.useApi) {
      try {
        const respuesta = await firstValueFrom(this.api.login(email.trim().toLowerCase(), contrasena));
        if ('requiereCodigo' in respuesta) return {ok:true,reto:respuesta.reto};
        localStorage.setItem(STORAGE_TOKEN, respuesta.token);
        this.establecerUsuarioReal(respuesta.usuario);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error instanceof HttpErrorResponse && error.status === 401
          ? 'Correo o contraseña incorrectos.' : error instanceof HttpErrorResponse && typeof error.error?.message==='string' ? error.error.message : 'No se pudo iniciar sesión. Verifica la conexión y los datos.' };
      }
    }
    // RF-01: error genérico sin revelar qué dato falló.
    const errorGenerico = 'Correo o contraseña incorrectos.';
    if (!email.trim() || !contrasena.trim()) {
      return { ok: false, error: errorGenerico };
    }
    const usuario = this.usuarios().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!usuario || contrasena.length < 8) {
      return { ok: false, error: errorGenerico };
    }
    this.guardarSesion(usuario);
    return { ok: true };
  }

  async verificarCodigo(reto:string,codigo:string):Promise<{ok:true}|{ok:false;error:string}> {
    try {const r=await firstValueFrom(this.api.verificarCodigo(reto,codigo));localStorage.setItem(STORAGE_TOKEN,r.token);this.establecerUsuarioReal(r.usuario);return {ok:true};}
    catch(e){return {ok:false,error:e instanceof HttpErrorResponse&&typeof e.error?.message==='string'?e.error.message:'No se pudo verificar el código.'};}
  }

  async registrar(nombre: string, email: string, contrasena: string, confirmar: string,nombres?:string,apellidos?:string): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!nombre.trim() || !email.trim() || !contrasena) {
      return { ok: false, error: 'Completa todos los campos.' };
    }
    if (contrasena.length < 8) {
      return { ok: false, error: 'La contraseña debe tener al menos 8 caracteres.' };
    }
    if (contrasena !== confirmar) {
      return { ok: false, error: 'Las contraseñas no coinciden.' };
    }
    if (this.useApi) {
      try {
        await firstValueFrom(this.api.registrar(nombre.trim(), email.trim().toLowerCase(), contrasena,nombres,apellidos));
      } catch (error) {
        const mensaje = error instanceof HttpErrorResponse ? error.error?.message : null;
        return { ok: false, error: Array.isArray(mensaje) ? mensaje.join(' ') :
          typeof mensaje === 'string' ? mensaje : 'No se pudo registrar el usuario.' };
      }
      return {ok:true};
    }
    if (this.usuarios().some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'El email ya está registrado.' };
    }
    const id = Math.max(...this.usuarios().map((u) => u.id)) + 1;
    const usuario: Usuario = {
      id,
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      iniciales: this.iniciales(nombre),
      color: '#2563eb',
    };
    this.usuarios.update((list) => [...list, usuario]);
    this.guardarSesion(usuario);
    return { ok: true };
  }

  private establecerUsuarioReal(datos: Pick<Usuario, 'id' | 'nombre' | 'email'>): void {
    const usuario: Usuario = { ...datos, iniciales: this.iniciales(datos.nombre), color: '#2563eb' };
    this.usuarios.set([usuario]);
    this.guardarSesion(usuario);
  }

  async actualizarPerfil(datos:{nombre:string;nombres?:string;apellidos?:string;correoRecordatorios:boolean;correoInvitaciones:boolean}):Promise<boolean> {
    const token=localStorage.getItem(STORAGE_TOKEN);
    try {
      const d=await firstValueFrom(this.api.actualizarPerfil(datos));
      if(!token || localStorage.getItem(STORAGE_TOKEN)!==token) return false;
      const u={...d,iniciales:this.iniciales(d.nombre),color:this.sesion()?.color??'#2563eb'};
      this.usuarios.update(us=>us.map(x=>x.id===u.id?u:x)); this.guardarSesion(u); return true;
    } catch(e) {this.mostrarToast(this.mensajeTableros(e));return false;}
  }
  async validarSesion(): Promise<boolean> {
    if (!this.useApi) return this.autenticado();
    if (!localStorage.getItem(STORAGE_TOKEN)) {
      this.limpiarSesion();
      return false;
    }
    try {
      const usuario = await firstValueFrom(this.api.perfil());
      this.establecerUsuarioReal(usuario);
      return true;
    } catch {
      this.limpiarSesion();
      return false;
    }
  }

  private limpiarSesion(): void {
    localStorage.removeItem(STORAGE_USER);
    localStorage.removeItem(STORAGE_TOKEN);
    this.sesion.set(null);
    if (this.useApi) {
      this.usuarios.set([]);
      this.tableros.set([]);
      this.listas.set([]);
      this.tarjetas.set([]);
      this.etiquetas.set([]);
      this.historial.set([]);
    }
  }

  async cerrarSesion(): Promise<void> {
    try {
      if (this.useApi && localStorage.getItem(STORAGE_TOKEN)) {
        await firstValueFrom(this.api.logout());
      }
    } catch {
      // El cierre local debe realizarse incluso si el servidor no responde.
    } finally {
      this.limpiarSesion();
    }
  }

  readonly modoApi = this.useApi;
  readonly errorTableros = signal<string | null>(null);

  private mensajeTableros(error: unknown): string {
    const mensaje = error instanceof HttpErrorResponse ? error.error?.message : null;
    return Array.isArray(mensaje) ? mensaje.join(' ') :
      typeof mensaje === 'string' ? mensaje : 'No se pudo completar la operación de tableros.';
  }

  async cargarInterior(id: number): Promise<boolean> {
    const token = localStorage.getItem(STORAGE_TOKEN);
    if (!token || !this.sesion()) return false;
    type Persona = { id: number; nombre: string; email: string };
    type Tag = { id: number; nombre: string; color: Etiqueta['color'] };
    type Card = { id: number; listaId: number; titulo: string; descripcion: string | null; fechaVencimiento: string | null; fechaInicio?: string|null; vencimientoConHora?:boolean; recordatorioMinutos?:number|null; cumplidaManual?:boolean|null; orden: number; totalComentarios?: number; responsables: Persona[]; etiquetas: Tag[]; checklist: {id:number; texto:string; hecho:boolean}[] };
    type Detail = { id:number; nombre:string; archivado:boolean; listaFinalId?:number|null; miembros: {usuarioId:number; nombre:string; email:string; rol:RolMiembro}[]; etiquetas:Tag[]; listas: {id:number; nombre:string; color?:string; limite:number|null; orden:number; tarjetas:Card[]}[] };
    try {
      const d = await firstValueFrom(this.api.detalleTablero(id)) as Detail;
      if (localStorage.getItem(STORAGE_TOKEN) !== token) return false;
      const users = new Map(this.usuarios().map(u => [u.id,u]));
      for (const m of d.miembros) if (!users.has(m.usuarioId)) users.set(m.usuarioId, {id:m.usuarioId,nombre:m.nombre,email:m.email,iniciales:this.iniciales(m.nombre),color:'#2563eb'});
      this.usuarios.set([...users.values()]);
      this.tableros.update(ts => [...ts.filter(t=>t.id!==id), {id:d.id,nombre:d.nombre,archivado:d.archivado,listaFinalId:d.listaFinalId??null,creadorId:0,miembros:d.miembros.map(m=>({usuarioId:m.usuarioId,rol:m.rol}))}]);
      this.listas.set(d.listas.map(l=>({id:String(l.id),tableroId:id,nombre:l.nombre,color:normalizarColorLista(l.color),limite:l.limite,orden:l.orden})));
      this.etiquetas.set(d.etiquetas.map(e=>({...e,id:String(e.id)})));
      this.tarjetas.set(d.listas.flatMap(l=>l.tarjetas.map(t=>({id:String(t.id),listaId:String(l.id),titulo:t.titulo,descripcion:t.descripcion??'',fechaVencimiento:t.vencimientoConHora ? t.fechaVencimiento : t.fechaVencimiento?.slice(0,10)??null,fechaInicio:t.fechaInicio??null,recordatorioMinutos:t.recordatorioMinutos??null,cumplidaManual:t.cumplidaManual??null,orden:t.orden,responsableIds:t.responsables.map(u=>u.id),etiquetaIds:t.etiquetas.map(e=>String(e.id)),checklist:t.checklist.map(c=>({...c,id:String(c.id)})),comentarios:[],totalComentarios:t.totalComentarios??0}))));
      return true;
    } catch (e) { this.mostrarToast(this.mensajeTableros(e)); return false; }
  }

  async operarInterior(id:number, accion:()=>import('rxjs').Observable<unknown>): Promise<boolean> {
    try { await firstValueFrom(accion()); } catch(e) { this.mostrarToast(this.mensajeTableros(e)); return false; }
    if (!await this.cargarInterior(id)) this.mostrarToast('Cambio guardado. Recarga el tablero para actualizar la vista.');
    return true;
  }

  async cargarMisTableros(): Promise<void> {
    if (!this.useApi) return;
    const usuario = this.sesion();
    const token = localStorage.getItem(STORAGE_TOKEN);
    if (!usuario || !token) return;
    this.errorTableros.set(null);
    type Resumen = { id: number; nombre: string; archivado: boolean; eliminado?:boolean; rol: RolMiembro; miembros?: {usuarioId:number;nombre:string;email:string;rol:RolMiembro}[] };
    type Miembro = { usuarioId: number; nombre: string; email: string; rol: RolMiembro };
    try {
      const [activos, archivados] = await Promise.all([
        firstValueFrom(this.api.misTableros()),
        firstValueFrom(this.api.misTableros(true)),
      ]);
      const resumenes = [...(activos as Resumen[]), ...(archivados as Resumen[])];
      const usuarios = new Map<number, Usuario>([[usuario.id, usuario]]);
      const tableros = await Promise.all(resumenes.map(async (r): Promise<Tablero> => {
        let miembros: MiembroTablero[] = [{ usuarioId: usuario.id, rol: r.rol }];
        try {
          if (r.eliminado) return {id:r.id,nombre:r.nombre,archivado:true,eliminado:true,creadorId:0,miembros};
          const detalle = {miembros:r.miembros ?? []} as {miembros:Miembro[]};
          if (!detalle.miembros.length) return {id:r.id,nombre:r.nombre,archivado:r.archivado,eliminado:r.eliminado,creadorId:0,miembros};
          miembros = detalle.miembros.map(m => {
            if (!usuarios.has(m.usuarioId)) usuarios.set(m.usuarioId, {
              id: m.usuarioId, nombre: m.nombre, email: m.email,
              iniciales: this.iniciales(m.nombre), color: '#2563eb',
            });
            return { usuarioId: m.usuarioId, rol: m.rol };
          });
        } catch {
          // El resumen sigue siendo válido aunque el detalle no esté disponible.
        }
        return { id: r.id, nombre: r.nombre, archivado: r.archivado,
          creadorId: 0, eliminado:r.eliminado??false, miembros };
      }));
      if (localStorage.getItem(STORAGE_TOKEN) !== token) return;
      this.usuarios.set([...usuarios.values()]);
      this.tableros.set(tableros);
    } catch (error) {
      if (localStorage.getItem(STORAGE_TOKEN) === token) this.errorTableros.set(this.mensajeTableros(error));
    }
  }

  async crearTableroReal(nombre: string): Promise<boolean> {
    if (!this.useApi) return !!this.crearTablero(nombre);
    if (!this.sesion() || !nombre.trim()) return false;
    const token = localStorage.getItem(STORAGE_TOKEN);
    this.errorTableros.set(null);
    try {
      const r=await firstValueFrom(this.api.crearTablero(nombre.trim())) as {id:number;nombre:string;archivado:boolean;rol:RolMiembro};
      if (localStorage.getItem(STORAGE_TOKEN) !== token) return false;
      const u=this.sesion();if(!u)return false;
      this.tableros.update(ts=>[...ts,{id:r.id,nombre:r.nombre,archivado:false,creadorId:u.id,miembros:[{usuarioId:u.id,rol:'admin'}]}]);
      return true;
    } catch (error) {
      if (localStorage.getItem(STORAGE_TOKEN) === token) this.errorTableros.set(this.mensajeTableros(error));
      return false;
    }
  }

  async gestionarTableroReal(id: number, accion: 'renombrar' | 'archivar' | 'restaurar' | 'eliminar' | 'recuperar' | 'purgar', nombre = ''): Promise<boolean> {
    if (!this.esAdmin(id)) return false;
    if (!this.useApi) {
      if (accion === 'purgar') this.tableros.update(ts=>ts.filter(t=>t.id!==id));
      else if (accion === 'renombrar') this.renombrarTablero(id, nombre);
      else if (accion === 'eliminar' || accion === 'recuperar') this.tableros.update(ts=>ts.map(t=>t.id===id?{...t,archivado:true,eliminado:accion==='eliminar'}:t));
      else this.tableros.update(ts => ts.map(t => t.id === id ? {...t, archivado: accion === 'archivar'} : t));
      return true;
    }
    const token = localStorage.getItem(STORAGE_TOKEN);
    if (!token) return false;
    this.errorTableros.set(null);
    try {
      if (accion === 'purgar') await firstValueFrom(this.api.purgarTablero(id));
      else if (accion === 'renombrar') await firstValueFrom(this.api.renombrarTablero(id, nombre.trim()));
      else if (accion === 'archivar') await firstValueFrom(this.api.archivarTablero(id));
      else if (accion === 'eliminar' || accion === 'recuperar') await firstValueFrom(this.api.papeleraTablero(id, accion==='recuperar'));
      else await firstValueFrom(this.api.restaurarTablero(id));
      if (localStorage.getItem(STORAGE_TOKEN) !== token) return false;
      if (accion==='purgar') this.tableros.update(ts=>ts.filter(t=>t.id!==id));
      else this.tableros.update(ts => ts.map(t => t.id !== id ? t : accion === 'renombrar' ? {...t, nombre: nombre.trim()} : accion==='eliminar'||accion==='recuperar'?{...t,archivado:true,eliminado:accion==='eliminar'}:{...t, archivado: accion === 'archivar'}));
      return true;
    } catch (error) {
      if (localStorage.getItem(STORAGE_TOKEN) === token) this.errorTableros.set(this.mensajeTableros(error));
      return false;
    }
  }

  crearTablero(nombre: string): Tablero | null {
    if (this.useApi) {
      this.mostrarToast('La integración de tableros está pendiente.');
      return null;
    }
    const user = this.sesion();
    if (!user || !nombre.trim()) return null;
    const id = Math.max(0, ...this.tableros().map((t) => t.id)) + 1;
    const tablero: Tablero = {
      id,
      nombre: nombre.trim(),
      archivado: false,
      creadorId: user.id,
      miembros: [{ usuarioId: user.id, rol: 'admin' }],
    };
    this.tableros.update((t) => [...t, tablero]);
    const base = this.listas().length;
    this.listas.update((l) => [
      ...l,
      { id: `l-${id}-1`, tableroId: id, nombre: 'Por hacer', color: COLOR_LISTA_PREDETERMINADO, limite: null, orden: base },
      { id: `l-${id}-2`, tableroId: id, nombre: 'En progreso', color: COLOR_LISTA_PREDETERMINADO, limite: null, orden: base + 1 },
      { id: `l-${id}-3`, tableroId: id, nombre: 'Hecho', color: COLOR_LISTA_PREDETERMINADO, limite: null, orden: base + 2 },
    ]);
    this.agregarHistorial(id, `${user.nombre} creó el tablero «${tablero.nombre}».`);
    return tablero;
  }

  renombrarTablero(tableroId: number, nombre: string): void {
    if (!this.esAdmin(tableroId) || !nombre.trim()) return;
    this.tableros.update((list) =>
      list.map((t) => (t.id === tableroId ? { ...t, nombre: nombre.trim() } : t)),
    );
  }

  archivarTablero(tableroId: number): void {
    if (!this.esAdmin(tableroId)) return;
    this.tableros.update((list) =>
      list.map((t) => (t.id === tableroId ? { ...t, archivado: true } : t)),
    );
  }

  crearLista(tableroId: number, nombre: string): void {
    if (!this.puedeGestionarEstructura(tableroId) || !nombre.trim()) return;
    const orden = this.listasDeTablero(tableroId).length;
    const id = `l-${Date.now()}`;
    this.listas.update((l) => [...l, { id, tableroId, nombre: nombre.trim(), color: COLOR_LISTA_PREDETERMINADO, limite: null, orden }]);
    const user = this.sesion();
    if (user) {
      this.agregarHistorial(tableroId, `${user.nombre} creó la lista «${nombre.trim()}».`);
    }
  }

  renombrarLista(listaId: string, nombre: string): void {
    const lista = this.listas().find((l) => l.id === listaId);
    if (!lista || !this.puedeGestionarEstructura(lista.tableroId) || !nombre.trim()) return;
    this.listas.update((l) => l.map((x) => (x.id === listaId ? { ...x, nombre: nombre.trim() } : x)));
  }

  /** Solo para el modo local; en modo API se utiliza PATCH y se recarga el tablero. */
  cambiarColorListaLocal(listaId: string, color: string): boolean {
    if (this.useApi || !esColorListaValido(color)) return false;
    const lista = this.listas().find(l => l.id === listaId);
    if (!lista || lista.archivada || !this.esAdmin(lista.tableroId) || this.tableroPorId(lista.tableroId)?.archivado) return false;
    const nuevo = normalizarColorLista(color);
    if (normalizarColorLista(lista.color) === nuevo) return true;
    this.listas.update(listas => listas.map(l => l.id === listaId ? { ...l, color: nuevo } : l));
    this.agregarHistorial(lista.tableroId, `cambió el color de la lista «${lista.nombre}» a ${nuevo}`);
    return true;
  }

  definirLimite(listaId: string, limite: number | null): { ok: true } | { ok: false; error: string } {
    const lista = this.listas().find((l) => l.id === listaId);
    if (!lista || !this.puedeGestionarEstructura(lista.tableroId)) {
      return { ok: false, error: 'Solo el administrador puede definir límites.' };
    }
    const actuales = this.tarjetasDeLista(listaId).length;
    // RN-09: el límite no puede ser menor que las tarjetas actuales.
    if (limite != null && limite < actuales) {
      return {
        ok: false,
        error: `El límite no puede ser menor que las ${actuales} tarjetas que ya tiene la lista.`,
      };
    }
    this.listas.update((l) => l.map((x) => (x.id === listaId ? { ...x, limite } : x)));
    const user = this.sesion();
    if (user && limite != null) {
      this.agregarHistorial(
        lista.tableroId,
        `${user.nombre} definió un límite de ${limite} tarjetas en «${lista.nombre}».`,
      );
    } else if (user && limite == null) {
      this.agregarHistorial(lista.tableroId, `${user.nombre} quitó el límite de «${lista.nombre}».`);
    }
    return { ok: true };
  }

  moverLista(listaId: string, direccion: -1 | 1): void {
    const lista = this.listas().find((l) => l.id === listaId);
    if (!lista || !this.puedeGestionarEstructura(lista.tableroId)) return;
    const ordenadas = this.listasDeTablero(lista.tableroId);
    const idx = ordenadas.findIndex((l) => l.id === listaId);
    const swap = ordenadas[idx + direccion];
    if (!swap) return;
    this.listas.update((all) =>
      all.map((l) => {
        if (l.id === lista.id) return { ...l, orden: swap.orden };
        if (l.id === swap.id) return { ...l, orden: lista.orden };
        return l;
      }),
    );
  }

  archivarLista(listaId: string): void {
    const lista = this.listas().find((l) => l.id === listaId);
    if (!lista || !this.puedeGestionarEstructura(lista.tableroId)) return;
    this.listas.update((l) => l.map((x) => (x.id === listaId ? { ...x, archivada: true } : x)));
    const user = this.sesion();
    if (user) {
      this.agregarHistorial(lista.tableroId, `${user.nombre} archivó la lista «${lista.nombre}».`);
    }
  }

  crearTarjeta(listaId: string, titulo: string, descripcion = ''): Tarjeta | null {
    const lista = this.listas().find((l) => l.id === listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return null;
    if (!titulo.trim()) {
      this.mostrarToast('El título de la tarjeta no puede estar vacío.');
      return null;
    }
    if (lista.limite != null && this.tarjetasDeLista(listaId).length >= lista.limite) {
      this.mostrarToast(
        `No se puede crear la tarjeta: la lista «${lista.nombre}» ya alcanzó su límite de ${lista.limite} tarjetas.`,
      );
      return null;
    }
    const orden = this.tarjetasDeLista(listaId).length;
    const tarjeta: Tarjeta = {
      id: `c-${Date.now()}`,
      listaId,
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      etiquetaIds: [],
      responsableIds: [],
      fechaVencimiento: null,
      checklist: [],
      comentarios: [],
      orden,
    };
    this.tarjetas.update((t) => [...t, tarjeta]);
    const user = this.sesion();
    if (user) {
      this.agregarHistorial(
        lista.tableroId,
        `${user.nombre} creó la tarjeta «${tarjeta.titulo}» en «${lista.nombre}».`,
      );
    }
    return tarjeta;
  }

  actualizarTarjeta(tarjetaId: string, patch: Partial<Tarjeta>, opciones?: { registrarHistorial?: boolean }): void {
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!tarjeta) return;
    const lista = this.listas().find((l) => l.id === tarjeta.listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return;
    if (patch.titulo !== undefined && !patch.titulo.trim()) {
      this.mostrarToast('El título de la tarjeta no puede estar vacío.');
      return;
    }
    // RN-06: responsables solo miembros del tablero.
    if (patch.responsableIds) {
      const tablero = this.tableroPorId(lista.tableroId);
      const miembros = new Set(
        (tablero?.miembros ?? []).filter((m) => !m.pendiente).map((m) => m.usuarioId),
      );
      patch = {
        ...patch,
        responsableIds: patch.responsableIds.filter((id) => miembros.has(id)),
      };
    }
    this.tarjetas.update((list) =>
      list.map((t) => (t.id === tarjetaId ? { ...t, ...patch, id: t.id, listaId: patch.listaId ?? t.listaId } : t)),
    );
    if (opciones?.registrarHistorial) {
      const user = this.sesion();
      if (user) {
        this.agregarHistorial(lista.tableroId, `${user.nombre} editó la tarjeta «${tarjeta.titulo}».`);
      }
    }
  }

  alternarResponsable(tarjetaId: string, usuarioId: number): void {
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!tarjeta) return;
    const lista = this.listas().find((l) => l.id === tarjeta.listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return;
    const tablero = this.tableroPorId(lista.tableroId);
    const esMiembro = tablero?.miembros.some((m) => m.usuarioId === usuarioId && !m.pendiente);
    if (!esMiembro) {
      this.mostrarToast('Solo se puede asignar a miembros del tablero.');
      return;
    }
    const tiene = tarjeta.responsableIds.includes(usuarioId);
    const responsableIds = tiene
      ? tarjeta.responsableIds.filter((id) => id !== usuarioId)
      : [...tarjeta.responsableIds, usuarioId];
    this.actualizarTarjeta(tarjetaId, { responsableIds }, { registrarHistorial: true });
  }

  alternarEtiqueta(tarjetaId: string, etiquetaId: string): void {
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!tarjeta) return;
    const lista = this.listas().find((l) => l.id === tarjeta.listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return;
    const etiquetaIds = tarjeta.etiquetaIds.includes(etiquetaId)
      ? tarjeta.etiquetaIds.filter((id) => id !== etiquetaId)
      : [...tarjeta.etiquetaIds, etiquetaId];
    this.actualizarTarjeta(tarjetaId, { etiquetaIds }, { registrarHistorial: true });
  }

  definirFechaVencimiento(tarjetaId: string, fecha: string | null): void {
    this.actualizarTarjeta(tarjetaId, { fechaVencimiento: fecha }, { registrarHistorial: true });
  }

  moverTarjeta(tarjetaId: string, destinoListaId: string): boolean {
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!tarjeta) return false;
    const origen = this.listas().find((l) => l.id === tarjeta.listaId);
    const destino = this.listas().find((l) => l.id === destinoListaId);
    if (!origen || !destino || !this.puedeEditarTarjetas(destino.tableroId)) return false;
    if (origen.id === destino.id) return true;
    if (destino.limite != null && this.tarjetasDeLista(destino.id).length >= destino.limite) {
      this.mostrarToast(
        `No se puede mover la tarjeta: la lista «${destino.nombre}» ya alcanzó su límite de ${destino.limite} tarjetas.`,
      );
      return false;
    }
    const orden = this.tarjetasDeLista(destino.id).length;
    this.tarjetas.update((list) =>
      list.map((t) => (t.id === tarjetaId ? { ...t, listaId: destino.id, orden } : t)),
    );
    const user = this.sesion();
    if (user) {
      this.agregarHistorial(
        destino.tableroId,
        `${user.nombre} movió «${tarjeta.titulo}» de «${origen.nombre}» a «${destino.nombre}».`,
      );
    }
    return true;
  }

  agregarComentario(tarjetaId: string, texto: string): void {
    const user = this.sesion();
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!user || !tarjeta || !texto.trim()) return;
    const lista = this.listas().find((l) => l.id === tarjeta.listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return;
    const comentario: Comentario = {
      id: `cm-${Date.now()}`,
      autorId: user.id,
      texto: texto.trim(),
      creadoEn: new Date().toISOString(),
    };
    this.tarjetas.update((list) =>
      list.map((t) =>
        t.id === tarjetaId ? { ...t, comentarios: [comentario, ...t.comentarios] } : t,
      ),
    );
    this.agregarHistorial(lista.tableroId, `${user.nombre} comentó en «${tarjeta.titulo}».`);
  }

  toggleChecklist(tarjetaId: string, itemId: string): void {
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!tarjeta) return;
    const lista = this.listas().find((l) => l.id === tarjeta.listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return;
    let textoHecho = '';
    this.tarjetas.update((list) =>
      list.map((t) => {
        if (t.id !== tarjetaId) return t;
        const checklist = t.checklist.map((c) => {
          if (c.id !== itemId) return c;
          const next = { ...c, hecho: !c.hecho };
          if (next.hecho) textoHecho = next.texto;
          return next;
        });
        return { ...t, checklist };
      }),
    );
    const user = this.sesion();
    if (user && textoHecho) {
      this.agregarHistorial(lista.tableroId, `${user.nombre} completó «${textoHecho}» en «${tarjeta.titulo}».`);
    }
  }

  agregarChecklistItem(tarjetaId: string, texto: string): void {
    const tarjeta = this.tarjetas().find((t) => t.id === tarjetaId);
    if (!tarjeta || !texto.trim()) return;
    const lista = this.listas().find((l) => l.id === tarjeta.listaId);
    if (!lista || !this.puedeEditarTarjetas(lista.tableroId)) return;
    const item: ChecklistItem = { id: `ch-${crypto.randomUUID()}`, texto: texto.trim(), hecho: false };
    this.tarjetas.update((list) =>
      list.map((t) => (t.id === tarjetaId ? { ...t, checklist: [...t.checklist, item] } : t)),
    );
  }

  invitarMiembro(tableroId: number, email: string, rol: RolMiembro): { ok: true } | { ok: false; error: string } {
    if (!this.esAdmin(tableroId)) return { ok: false, error: 'Solo los administradores pueden invitar.' };
    const usuario = this.usuarios().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!usuario) return { ok: false, error: 'No hay un usuario con ese correo.' };
    const tablero = this.tableroPorId(tableroId);
    if (!tablero) return { ok: false, error: 'Tablero no encontrado.' };
    if (tablero.miembros.some((m) => m.usuarioId === usuario.id && !m.pendiente)) {
      return { ok: false, error: 'Esa persona ya es miembro del tablero.' };
    }
    const miembro: MiembroTablero = { usuarioId: usuario.id, rol, pendiente: true };
    this.tableros.update((list) =>
      list.map((t) =>
        t.id === tableroId
          ? {
              ...t,
              miembros: [...t.miembros.filter((m) => m.usuarioId !== usuario.id), miembro],
            }
          : t,
      ),
    );
    const actor = this.sesion();
    if (actor) {
      this.agregarHistorial(
        tableroId,
        `${actor.nombre} invitó a ${usuario.nombre} como ${rol}.`,
      );
    }
    return { ok: true };
  }

  cambiarRol(tableroId: number, usuarioId: number, rol: RolMiembro): { ok: true } | { ok: false; error: string } {
    if (!this.esAdmin(tableroId)) return { ok: false, error: 'Solo los administradores pueden cambiar roles.' };
    const tablero = this.tableroPorId(tableroId);
    if (!tablero) return { ok: false, error: 'Tablero no encontrado.' };
    const admins = tablero.miembros.filter((m) => m.rol === 'admin' && !m.pendiente);
    const actual = tablero.miembros.find((m) => m.usuarioId === usuarioId);
    if (actual?.rol === 'admin' && rol !== 'admin' && admins.length <= 1) {
      return { ok: false, error: 'Debe quedar al menos un administrador en el tablero.' };
    }
    this.tableros.update((list) =>
      list.map((t) =>
        t.id === tableroId
          ? {
              ...t,
              miembros: t.miembros.map((m) =>
                m.usuarioId === usuarioId ? { ...m, rol, pendiente: false } : m,
              ),
            }
          : t,
      ),
    );
    return { ok: true };
  }

  quitarMiembro(tableroId: number, usuarioId: number): { ok: true } | { ok: false; error: string } {
    if (!this.esAdmin(tableroId)) return { ok: false, error: 'Solo los administradores pueden quitar miembros.' };
    const tablero = this.tableroPorId(tableroId);
    if (!tablero) return { ok: false, error: 'Tablero no encontrado.' };
    const target = tablero.miembros.find((m) => m.usuarioId === usuarioId);
    if (target?.rol === 'admin') {
      const admins = tablero.miembros.filter((m) => m.rol === 'admin' && !m.pendiente);
      if (admins.length <= 1) {
        return { ok: false, error: 'Debe quedar al menos un administrador en el tablero.' };
      }
    }
    this.tableros.update((list) =>
      list.map((t) =>
        t.id === tableroId
          ? { ...t, miembros: t.miembros.filter((m) => m.usuarioId !== usuarioId) }
          : t,
      ),
    );
    return { ok: true };
  }

  mostrarToast(mensaje: string): void {
    this.toast.set(mensaje);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 4200);
  }

  private coincideFiltro(tarjeta: Tarjeta, filtros: FiltrosTablero): boolean {
    const completa = tarjetaCumplida(tarjeta);
    if (filtros.cumplimiento === 'completa' && !completa) return false;
    if (filtros.cumplimiento === 'pendiente' && completa) return false;
    if (filtros.texto) {
      const q = filtros.texto.toLowerCase();
      const hay =
        tarjeta.titulo.toLowerCase().includes(q) ||
        tarjeta.descripcion.toLowerCase().includes(q);
      if (!hay) return false;
    }
    if (filtros.responsableId != null && !tarjeta.responsableIds.includes(filtros.responsableId)) {
      return false;
    }
    if (filtros.etiquetaId && !tarjeta.etiquetaIds.includes(filtros.etiquetaId)) {
      return false;
    }
    if (filtros.vencimiento) {
      const venc = this.estadoVencimiento(tarjeta.fechaVencimiento);
      if (filtros.vencimiento === 'sin_fecha' && tarjeta.fechaVencimiento) return false;
      if (filtros.vencimiento === 'vencidas' && venc !== 'vencida') return false;
      if (filtros.vencimiento === 'hoy' && venc !== 'hoy') return false;
      if (filtros.vencimiento === 'semana' && venc !== 'hoy' && venc !== 'semana') return false;
    }
    return true;
  }

  estadoVencimiento(fecha: string | null): 'vencida' | 'hoy' | 'semana' | 'futura' | 'ninguna' {
    if (!fecha) return 'ninguna';
    const d = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? new Date(`${fecha}T00:00:00`) : new Date(fecha);
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = Math.round((end.getTime() - start.getTime()) / 86400000);
    if (diff < 0 || (fecha.includes('T') && d.getTime()<now.getTime())) return 'vencida';
    if (diff === 0) return 'hoy';
    if (diff <= 7) return 'semana';
    return 'futura';
  }

  private agregarHistorial(tableroId: number, texto: string): void {
    const actorId = this.sesion()?.id ?? 1;
    const evento: EventoHistorial = {
      id: `h-${Date.now()}`,
      tableroId,
      actorId,
      texto,
      creadoEn: new Date().toISOString(),
      grupo: 'hoy',
    };
    this.historial.update((h) => [evento, ...h]);
  }

  private iniciales(nombre: string): string {
    return nombre
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join('');
  }

  private guardarSesion(usuario: Usuario): void {
    localStorage.setItem(STORAGE_USER, JSON.stringify(usuario));
    this.sesion.set(usuario);
  }

  private leerSesion(): Usuario | null {
    try {
      const raw = localStorage.getItem(STORAGE_USER);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }

  private seedTableros(): Tablero[] {
    return [
      {
        id: 1,
        nombre: 'Proyecto Final DS1',
        archivado: false,
        creadorId: 1,
        miembros: [
          { usuarioId: 1, rol: 'admin' },
          { usuarioId: 2, rol: 'miembro' },
          { usuarioId: 3, rol: 'miembro' },
          { usuarioId: 4, rol: 'observador' },
          { usuarioId: 5, rol: 'miembro', pendiente: true },
        ],
      },
      {
        id: 2,
        nombre: 'Sprint Marketing',
        archivado: false,
        creadorId: 5,
        miembros: [
          { usuarioId: 5, rol: 'admin' },
          { usuarioId: 1, rol: 'miembro' },
        ],
      },
      {
        id: 3,
        nombre: 'Plan de pruebas',
        archivado: false,
        creadorId: 6,
        miembros: [
          { usuarioId: 6, rol: 'admin' },
          { usuarioId: 1, rol: 'observador' },
          { usuarioId: 7, rol: 'miembro' },
        ],
      },
      {
        id: 4,
        nombre: 'Investigación UX',
        archivado: false,
        creadorId: 1,
        miembros: [{ usuarioId: 1, rol: 'admin' }],
      },
      {
        id: 5,
        nombre: 'Retrospectiva Q3',
        archivado: true,
        creadorId: 1,
        miembros: [{ usuarioId: 1, rol: 'admin' }],
      },
    ];
  }

  private seedListas(): Lista[] {
    return [
      { id: 'l1', tableroId: 1, nombre: 'Por hacer', color: COLOR_LISTA_PREDETERMINADO, limite: 5, orden: 0 },
      { id: 'l2', tableroId: 1, nombre: 'En progreso', color: COLOR_LISTA_PREDETERMINADO, limite: 4, orden: 1 },
      { id: 'l3', tableroId: 1, nombre: 'Hecho', color: COLOR_LISTA_PREDETERMINADO, limite: null, orden: 2 },
    ];
  }

  private seedTarjetas(): Tarjeta[] {
    return [
      {
        id: 'c1',
        listaId: 'l1',
        titulo: 'Diseñar wireframes de la aplicación',
        descripcion: 'Definir pantallas principales del sistema Kanban.',
        etiquetaIds: ['diseno'],
        responsableIds: [1, 3],
        fechaVencimiento: '2026-11-22',
        checklist: [
          { id: 'ch1', texto: 'Boceto móvil', hecho: true },
          { id: 'ch2', texto: 'Boceto escritorio', hecho: false },
          { id: 'ch3', texto: 'Validación con el equipo', hecho: false },
        ],
        comentarios: [{ id: 'cm1', autorId: 1, texto: 'Priorizar login y tablero.', creadoEn: '2026-11-15T09:00:00' }],
        orden: 0,
      },
      {
        id: 'c2',
        listaId: 'l1',
        titulo: 'Configurar repositorio en GitHub',
        descripcion: '',
        etiquetaIds: ['backend'],
        responsableIds: [2],
        fechaVencimiento: null,
        checklist: [],
        comentarios: [],
        orden: 1,
      },
      {
        id: 'c3',
        listaId: 'l1',
        titulo: 'Redactar historias de usuario',
        descripcion: 'Documentar requisitos funcionales del MVP.',
        etiquetaIds: ['documentacion'],
        responsableIds: [1],
        fechaVencimiento: '2026-11-10',
        checklist: [],
        comentarios: [],
        orden: 2,
      },
      {
        id: 'c4',
        listaId: 'l2',
        titulo: 'Pantalla de inicio de sesión',
        descripcion: 'Formulario de acceso con validación.',
        etiquetaIds: ['frontend', 'urgente'],
        responsableIds: [1, 3],
        fechaVencimiento: '2026-11-18',
        checklist: [
          { id: 'ch4', texto: 'Layout', hecho: true },
          { id: 'ch5', texto: 'Validación', hecho: true },
          { id: 'ch6', texto: 'Estados de error', hecho: false },
          { id: 'ch7', texto: 'Enlace a registro', hecho: false },
        ],
        comentarios: [
          { id: 'cm2', autorId: 3, texto: 'Falta el estado de carga.', creadoEn: '2026-11-16T11:00:00' },
          { id: 'cm3', autorId: 1, texto: 'Lo reviso hoy.', creadoEn: '2026-11-16T12:00:00' },
          { id: 'cm4', autorId: 2, texto: 'Ok.', creadoEn: '2026-11-16T12:30:00' },
        ],
        orden: 0,
      },
      {
        id: 'c5',
        listaId: 'l2',
        titulo: 'API de registro de usuarios',
        descripcion:
          'Implementar el endpoint que registra un usuario nuevo. Debe validar que el correo no exista y guardar la contraseña cifrada.',
        etiquetaIds: ['backend', 'urgente'],
        responsableIds: [2],
        fechaVencimiento: '2026-11-14',
        checklist: [
          { id: 'ch8', texto: 'Definir el modelo Usuario', hecho: true },
          { id: 'ch9', texto: 'Cifrar la contraseña antes de guardarla', hecho: true },
          { id: 'ch10', texto: 'Validar que el correo sea único', hecho: true },
          { id: 'ch11', texto: 'Pruebas unitarias del endpoint', hecho: false },
          { id: 'ch12', texto: 'Documentar el endpoint', hecho: false },
          { id: 'ch13', texto: 'Revisión de código', hecho: false },
        ],
        comentarios: [
          {
            id: 'cm5',
            autorId: 2,
            texto: 'Ya quedó la validación del correo duplicado; faltan las pruebas.',
            creadoEn: '2026-11-16T15:00:00',
          },
          {
            id: 'cm6',
            autorId: 3,
            texto: '¿Ya está lista la validación del correo duplicado?',
            creadoEn: '2026-11-16T14:00:00',
          },
        ],
        orden: 1,
      },
      {
        id: 'c6',
        listaId: 'l2',
        titulo: 'Modelo entidad-relación',
        descripcion: '',
        etiquetaIds: ['backend', 'documentacion'],
        responsableIds: [2],
        fechaVencimiento: null,
        checklist: [],
        comentarios: [],
        orden: 2,
      },
      {
        id: 'c7',
        listaId: 'l2',
        titulo: 'Validar permisos en el servidor',
        descripcion: '',
        etiquetaIds: ['backend', 'urgente'],
        responsableIds: [2, 4],
        fechaVencimiento: '2026-11-20',
        checklist: [],
        comentarios: [],
        orden: 3,
      },
      {
        id: 'c8',
        listaId: 'l3',
        titulo: 'Definir tecnologías del proyecto',
        descripcion: '',
        etiquetaIds: ['documentacion'],
        responsableIds: [1],
        fechaVencimiento: null,
        checklist: [
          { id: 'ch14', texto: 'Frontend', hecho: true },
          { id: 'ch15', texto: 'Backend', hecho: true },
          { id: 'ch16', texto: 'Base de datos', hecho: true },
          { id: 'ch17', texto: 'Despliegue', hecho: true },
        ],
        comentarios: [],
        orden: 0,
      },
      {
        id: 'c9',
        listaId: 'l3',
        titulo: 'Crear tablero del equipo',
        descripcion: '',
        etiquetaIds: [],
        responsableIds: [1],
        fechaVencimiento: null,
        checklist: [],
        comentarios: [],
        orden: 1,
      },
    ];
  }

  private seedHistorial(): EventoHistorial[] {
    return [
      {
        id: 'h1',
        tableroId: 1,
        actorId: 1,
        texto: 'Laura Gómez movió «Diseñar wireframes de la aplicación» de Por hacer a En progreso.',
        creadoEn: '2026-11-16T10:32:00',
        grupo: 'hoy',
      },
      {
        id: 'h2',
        tableroId: 1,
        actorId: 2,
        texto: 'Juan Pérez comentó en «API de registro de usuarios».',
        creadoEn: '2026-11-16T09:15:00',
        grupo: 'hoy',
      },
      {
        id: 'h3',
        tableroId: 1,
        actorId: 1,
        texto: 'Laura Gómez completó «Validar que el correo sea único» en «API de registro de usuarios».',
        creadoEn: '2026-11-15T18:40:00',
        grupo: 'ayer',
      },
      {
        id: 'h4',
        tableroId: 1,
        actorId: 1,
        texto: 'Laura Gómez definió un límite de 4 tarjetas en «En progreso».',
        creadoEn: '2026-11-15T12:05:00',
        grupo: 'ayer',
      },
      {
        id: 'h5',
        tableroId: 1,
        actorId: 1,
        texto: 'Laura Gómez invitó a Daniel Suárez como observador.',
        creadoEn: '2026-11-14T16:20:00',
        grupo: 'anteriores',
      },
      {
        id: 'h6',
        tableroId: 1,
        actorId: 3,
        texto: 'Ana Ruiz creó la tarjeta «Pantalla de inicio de sesión».',
        creadoEn: '2026-11-13T11:00:00',
        grupo: 'anteriores',
      },
    ];
  }
}
