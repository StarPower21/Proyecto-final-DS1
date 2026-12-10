export type RolMiembro = 'admin' | 'miembro' | 'observador';

export type EtiquetaColor =
  | 'frontend'
  | 'backend'
  | 'diseno'
  | 'documentacion'
  | 'urgente'
  | string;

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
  fechaInicio?: string | null;
  recordatorioMinutos?: number | null;
  cumplidaManual?: boolean | null;
  checklist: ChecklistItem[];
  comentarios: Comentario[];
  totalComentarios?: number;
  orden: number;
}

/** Colores de listas: un único valor por lista, nunca por tarjeta. */
export const COLOR_LISTA_PREDETERMINADO = '#FFFFFF';

export function esColorListaValido(valor: unknown): valor is string {
  return typeof valor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(valor);
}

export function normalizarColorLista(valor: unknown): string {
  return esColorListaValido(valor) ? valor.toUpperCase() : COLOR_LISTA_PREDETERMINADO;
}

/** WCAG: elige negro o blanco según luminancia relativa para el mayor contraste. */
export function textoSobreColorLista(valor: unknown): string {
  const hex = normalizarColorLista(valor);
  const lineal = (inicio: number) => {
    const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : Math.pow((canal + 0.055) / 1.055, 2.4);
  };
  const luminancia = 0.2126 * lineal(1) + 0.7152 * lineal(3) + 0.0722 * lineal(5);
  return luminancia >= Math.sqrt(0.0525) - 0.05 ? '#000000' : '#FFFFFF';
}

export function tarjetaCumplida(t:Tarjeta):boolean { return t.cumplidaManual ?? (t.checklist.length>0 && t.checklist.every(i=>i.hecho)); }

export interface Lista {
  id: string;
  tableroId: number;
  nombre: string;
  /** Opcional para mantener compatibilidad con datos simulados anteriores. */
  color?: string;
  limite: number | null;
  orden: number;
  archivada?: boolean;
}

export interface Tablero {
  id: number;
  nombre: string;
  archivado: boolean;
  eliminado?: boolean;
  listaFinalId?: number | null;
  creadorId: number;
  miembros: MiembroTablero[];
}

export interface EventoHistorial {
  id: string;
  tableroId: number;
  actorId: number;
  texto: string;
  creadoEn: string;
  actorNombre?: string;
  grupo: 'hoy' | 'ayer' | 'anteriores';
}

export interface FiltrosTablero {
  texto: string;
  cumplimiento?: 'completa' | 'pendiente' | null;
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
