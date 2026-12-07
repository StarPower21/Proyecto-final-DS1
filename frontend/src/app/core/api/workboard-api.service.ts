import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment';
import { RolMiembro } from '../models';

/**
 * Cliente HTTP alineado con el backend (auth JWT + módulos de tableros/listas/tarjetas).
 * Activar con environment.useApi = true cuando PostgreSQL esté disponible.
 */
@Injectable({ providedIn: 'root' })
export class WorkboardApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  private headers(): HttpHeaders {
    const token = localStorage.getItem('workboard_token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  registrar(nombre: string, email: string, contrasena: string) {
    return this.http.post<{ id: number; nombre: string; email: string }>(`${this.base}/usuarios`, {
      nombre,
      email,
      contrasena,
    });
  }

  login(email: string, contrasena: string) {
    return this.http.post<{
      token: string;
      tipo: string;
      expiraEnSegundos: number;
      usuario: { id: number; nombre: string; email: string };
    }>(`${this.base}/auth/login`, { email, contrasena });
  }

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

  actualizarLista(tableroId: number, listaId: number, datos: { nombre?: string; limite?: number | null }) {
    return this.http.patch(`${this.base}/tableros/${tableroId}/listas/${listaId}`, datos, {
      headers: this.headers(),
    });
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
    datos: { titulo?: string; descripcion?: string; fechaVencimiento?: string | null },
  ) {
    return this.http.patch(`${this.base}/tarjetas/${tarjetaId}`, datos, { headers: this.headers() });
  }

  historial(tableroId: number): Observable<unknown> {
    return this.http.get(`${this.base}/tableros/${tableroId}/historial`, { headers: this.headers() });
  }
}
