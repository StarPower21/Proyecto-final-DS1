import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment';
import { RolMiembro } from '../models';

/**
 * Cliente HTTP alineado con el backend (auth JWT + módulos de tableros/listas/tarjetas).
 * Activar con environment.useApi = true cuando PostgreSQL esté disponible.
 */
export type SesionRespuesta = {token:string;tipo:string;expiraEnSegundos:number;usuario:{id:number;nombre:string;email:string}};
export type InvitacionPendiente={id:string;email:string;rol:RolMiembro;venceEn:string;estado:string};
export type LoginRespuesta = SesionRespuesta | {requiereCodigo:true;reto:string};

@Injectable({ providedIn: 'root' })
export class WorkboardApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  private headers(): HttpHeaders {
    const token = localStorage.getItem('workboard_token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  registrar(nombre: string, email: string, contrasena: string,nombres?:string,apellidos?:string) {
    return this.http.post<{ id: number; nombre: string; email: string }>(`${this.base}/usuarios`, {
      nombre,
      email,
      contrasena,nombres,apellidos,
    });
  }

  login(email:string,contrasena:string) { return this.http.post<LoginRespuesta>(`${this.base}/auth/login`,{email,contrasena}); }
  verificarCodigo(reto:string,codigo:string) { return this.http.post<SesionRespuesta>(`${this.base}/auth/verificar`,{reto,codigo}); }

  solicitarRecuperacion(email:string){return this.http.post<{mensaje:string}>(`${this.base}/auth/recuperar`,{email});}
  restablecerContrasena(token:string,nueva:string){return this.http.post<{ok:boolean}>(`${this.base}/auth/restablecer`,{token,nueva});}
  invitarPorCorreo(tableroId:number,email:string,rol:RolMiembro){return this.http.post<{mensaje:string}>(`${this.base}/auth/invitaciones`,{tableroId,email,rol},{headers:this.headers()});}
  aceptarInvitacion(token:string){return this.http.post<{tableroId:number}>(`${this.base}/auth/invitaciones/aceptar`,{token},{headers:this.headers()});}
  invitacionesPendientes(tableroId:number){return this.http.get<InvitacionPendiente[]>(`${this.base}/auth/invitaciones/${tableroId}`,{headers:this.headers()});}
  cancelarInvitacion(tableroId:number,id:string){return this.http.post<{ok:boolean}>(`${this.base}/auth/invitaciones/${tableroId}/${id}/cancelar`,{},{headers:this.headers()});}
  logout() {
    return this.http.post(`${this.base}/auth/logout`, {}, { headers: this.headers() });
  }

  usuarioActual() {
  return this.http.get<{
    id: number;
    nombre: string;
    email: string;
  }>(`${this.base}/auth/yo`, {
    headers: this.headers(),
  });
}

  misTableros(archivados = false) {
    return this.http.get(`${this.base}/tableros`, {
      headers: this.headers(),
      params: archivados ? { archivados: 'true' } : {},
    });
  }

  crearTablero(nombre: string) {
    return this.http.post(`${this.base}/tableros`, { nombre }, { headers: this.headers() });
  }

  papeleraTablero(id:number, recuperar=false) { return this.http.patch(`${this.base}/tableros/${id}/${recuperar ? 'recuperar' : 'papelera'}`, {}, {headers:this.headers()}); }

  tarjetasArchivadas(id:number){return this.http.get<{id:number;titulo:string;lista:string;listaArchivada:boolean;archivadaEn?:string|null;purgaDesde?:string|null}[]>(`${this.base}/tableros/${id}/tarjetas-archivadas`,{headers:this.headers()});}
  cambiarArchivoTarjeta(id:number,t:number,accion:'archivar'|'restaurar'|'purgar'){return this.http.patch(`${this.base}/tableros/${id}/tarjetas/${t}/${accion}`,{},{headers:this.headers()});}
  purgarLista(id:number,l:number){return this.http.patch(`${this.base}/tableros/${id}/listas/${l}/purgar`,{},{headers:this.headers()});}
  purgarTablero(id:number) {return this.http.patch(`${this.base}/tableros/${id}/purgar`,{}, {headers:this.headers()});}
  definirListaFinal(id:number,listaId:number|null) {return this.http.patch(`${this.base}/tableros/${id}/lista-final`,{listaId},{headers:this.headers()});}
  perfil() {return this.http.get<{id:number;nombre:string;nombres:string|null;apellidos:string|null;email:string;correoRecordatorios:boolean;correoInvitaciones:boolean;correoVerificado:boolean}>(`${this.base}/tableros/perfil`,{headers:this.headers()});}
  actualizarPerfil(datos:{nombre:string;nombres?:string;apellidos?:string;correoRecordatorios:boolean;correoInvitaciones:boolean}) {return this.http.patch<{id:number;nombre:string;nombres:string|null;apellidos:string|null;email:string;correoRecordatorios:boolean;correoInvitaciones:boolean;correoVerificado:boolean}>(`${this.base}/tableros/perfil`,datos,{headers:this.headers()});}
  cambiarContrasena(actual:string,nueva:string) {return this.http.patch(`${this.base}/tableros/perfil/contrasena`,{actual,nueva},{headers:this.headers()});}
  detalleTablero(id: number, filtros?: Record<string, string>) {
    return this.http.get(`${this.base}/tableros/${id}`, {
      headers: this.headers(),
      params: filtros ?? {},
    });
  }

  renombrarTablero(id: number, nombre: string) {
    return this.http.patch(`${this.base}/tableros/${id}`, { nombre }, { headers: this.headers() });
  }

  archivarTablero(id: number) {
    return this.http.patch(`${this.base}/tableros/${id}/archivar`, {}, { headers: this.headers() });
  }

  restaurarTablero(id: number) {
  return this.http.patch(
    `${this.base}/tableros/${id}/restaurar`,
    {},
    { headers: this.headers() }
  );
}

  invitarMiembro(tableroId: number, email: string, rol: RolMiembro) {
    return this.http.post(
      `${this.base}/tableros/${tableroId}/miembros`,
      { email, rol },
      { headers: this.headers() },
    );
  }

  cambiarRol(tableroId: number, usuarioId: number, rol: RolMiembro) {
    return this.http.patch(
      `${this.base}/tableros/${tableroId}/miembros/${usuarioId}`,
      { rol },
      { headers: this.headers() },
    );
  }

  quitarMiembro(tableroId: number, usuarioId: number) {
    return this.http.delete(`${this.base}/tableros/${tableroId}/miembros/${usuarioId}`, {
      headers: this.headers(),
    });
  }

  crearLista(tableroId: number, nombre: string, limite?: number | null) {
    return this.http.post(
      `${this.base}/tableros/${tableroId}/listas`,
      { nombre, limite },
      { headers: this.headers() },
    );
  }

  actualizarLista(tableroId: number, listaId: number, datos: { nombre?: string; limite?: number | null; color?: string }) {
    return this.http.patch(`${this.base}/tableros/${tableroId}/listas/${listaId}`, datos, {
      headers: this.headers(),
    });
  }

  reordenarLista(tableroId: number, listaId: number, posicion: number) {
    return this.http.patch(`${this.base}/tableros/${tableroId}/listas/${listaId}/reordenar`, { posicion }, { headers: this.headers() });
  }

  copiarLista(tableroId: number, listaId: number, nombre: string) {
    return this.http.post(`${this.base}/tableros/${tableroId}/listas/${listaId}/copiar`, { nombre }, { headers: this.headers() });
  }

  moverTodasTarjetas(tableroId: number, listaId: number, listaDestinoId: number) {
    return this.http.patch(`${this.base}/tableros/${tableroId}/listas/${listaId}/mover-todas`, { listaDestinoId }, { headers: this.headers() });
  }

  ordenarTarjetas(tableroId: number, listaId: number, criterio: 'titulo' | 'creacion' | 'creacion_desc' | 'vencimiento') {
    return this.http.patch(`${this.base}/tableros/${tableroId}/listas/${listaId}/ordenar-tarjetas`, { criterio }, { headers: this.headers() });
  }

  listasArchivadas(tableroId: number) {
    return this.http.get<{ id: number; nombre: string; color: string; archivadaEn?:string|null; purgaDesde?:string|null }[]>(`${this.base}/tableros/${tableroId}/listas`, { headers: this.headers(), params: { archivadas: 'true' } });
  }

  restaurarLista(tableroId: number, listaId: number) {
    return this.http.patch(`${this.base}/tableros/${tableroId}/listas/${listaId}/restaurar`, {}, { headers: this.headers() });
  }

  archivarLista(tableroId: number, listaId: number) {
    return this.http.patch(
      `${this.base}/tableros/${tableroId}/listas/${listaId}/archivar`,
      {},
      { headers: this.headers() },
    );
  }

  crearTarjeta(listaId: number, titulo: string, descripcion?: string) {
    return this.http.post(
      `${this.base}/listas/${listaId}/tarjetas`,
      { titulo, descripcion },
      { headers: this.headers() },
    );
  }

  moverTarjeta(tarjetaId: number, listaDestinoId: number, posicion?: number) {
    return this.http.patch(
      `${this.base}/tarjetas/${tarjetaId}/mover`,
      { listaDestinoId, posicion },
      { headers: this.headers() },
    );
  }

  actualizarTarjeta(
    tarjetaId: number,
    datos: { titulo?: string; descripcion?: string; fechaVencimiento?: string | null; fechaInicio?: string | null; recordatorioMinutos?: number | null; cumplidaManual?:boolean|null },
  ) {
    return this.http.patch(`${this.base}/tarjetas/${tarjetaId}`, datos, { headers: this.headers() });
  }

  detalleTarjeta(id: number) { return this.http.get(`${this.base}/tarjetas/${id}`, { headers: this.headers() }); }
  asignarResponsables(id: number, usuarioIds: number[]) { return this.http.put(`${this.base}/tarjetas/${id}/responsables`, { usuarioIds }, { headers: this.headers() }); }
  asignarEtiquetas(id: number, etiquetaIds: number[]) { return this.http.put(`${this.base}/tarjetas/${id}/etiquetas`, { etiquetaIds }, { headers: this.headers() }); }
  crearEtiqueta(tableroId: number, nombre: string, color: string) { return this.http.post<{id:number;nombre:string;color:string}>(`${this.base}/tableros/${tableroId}/etiquetas`, { nombre, color }, { headers: this.headers() }); }
  crearChecklistLote(id: number, textos: string[]) { return this.http.post(`${this.base}/tarjetas/${id}/checklist/lote`, { textos }, { headers: this.headers() }); }
  actualizarChecklist(id: number, itemId: number, datos: {hecho?: boolean; texto?: string}) { return this.http.patch(`${this.base}/tarjetas/${id}/checklist/${itemId}`, datos, { headers: this.headers() }); }
  eliminarChecklist(id: number, itemId: number) { return this.http.delete(`${this.base}/tarjetas/${id}/checklist/${itemId}`, { headers: this.headers() }); }
  crearComentario(id: number, texto: string) { return this.http.post(`${this.base}/tarjetas/${id}/comentarios`, { texto }, { headers: this.headers() }); }
  copiarTarjeta(id: number, listaDestinoId: number, titulo: string) { return this.http.post(`${this.base}/tarjetas/${id}/copiar`, { listaDestinoId, titulo }, { headers: this.headers() }); }

  historial(tableroId: number): Observable<unknown> {
    return this.http.get(`${this.base}/tableros/${tableroId}/historial`, { headers: this.headers() });
  }
}
