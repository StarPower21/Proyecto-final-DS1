export type RolMiembro = 'admin' | 'miembro' | 'observador';

export type EtiquetaColor =
  | 'frontend'
  | 'backend'
  | 'diseno'
  | 'documentacion'
  | 'urgente';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  iniciales: string;
  color: string;
}

export interface MiembroTablero {
  usuarioId: number;
  rol: RolMiembro;
  pendiente?: boolean;
}

export interface Etiqueta {
  id: string;
  nombre: string;
  color: EtiquetaColor;
}

export interface ChecklistItem {
  id: string;
  texto: string;
  hecho: boolean;
}

export interface Comentario {
  id: string;
  autorId: number;
  texto: string;
  creadoEn: string;
}

export interface Tarjeta {
  id: string;
  listaId: string;
  titulo: string;
  descripcion: string;
  etiquetaIds: string[];
  responsableIds: number[];
  fechaVencimiento: string | null;
  checklist: ChecklistItem[];
  comentarios: Comentario[];
  orden: number;
}

export interface Lista {
  id: string;
  tableroId: number;
  nombre: string;
  limite: number | null;
  orden: number;
  archivada?: boolean;
}

export interface Tablero {
  id: number;
  nombre: string;
  archivado: boolean;
  creadorId: number;
  miembros: MiembroTablero[];
}

export interface EventoHistorial {
  id: string;
  tableroId: number;
  actorId: number;
  texto: string;
  creadoEn: string;
  grupo: 'hoy' | 'ayer' | 'anteriores';
}

export interface FiltrosTablero {
  texto: string;
  responsableId: number | null;
  etiquetaId: string | null;
  vencimiento: 'vencidas' | 'hoy' | 'semana' | 'sin_fecha' | null;
}

export const ETIQUETAS_SEED: Etiqueta[] = [
  { id: 'frontend', nombre: 'Frontend', color: 'frontend' },
  { id: 'backend', nombre: 'Backend', color: 'backend' },
  { id: 'diseno', nombre: 'Diseño', color: 'diseno' },
  { id: 'documentacion', nombre: 'Documentación', color: 'documentacion' },
  { id: 'urgente', nombre: 'Urgente', color: 'urgente' },
];

export const ROL_LABEL: Record<RolMiembro, string> = {
  admin: 'Administrador',
  miembro: 'Miembro',
  observador: 'Observador',
};

export const ROL_DESC: Record<RolMiembro, string> = {
  admin: 'Control total del tablero, listas, tarjetas y miembros.',
  miembro: 'Puede crear, editar y mover tarjetas.',
  observador: 'Solo lectura; puede ver, pero no modificar.',
};
