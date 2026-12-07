import { Tarjeta } from './tarjeta.entity';
import { Usuario } from '../usuarios/usuario.entity';

export const aUsuarioPublico = (usuario: Usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre,
  email: usuario.email,
});

/** Representación JSON de una tarjeta (sin comentarios; ver `aComentario`). */
export function aTarjetaDto(tarjeta: Tarjeta, totalComentarios?: number) {
  return {
    id: tarjeta.id,
    listaId: tarjeta.listaId,
    titulo: tarjeta.titulo,
    descripcion: tarjeta.descripcion,
    fechaVencimiento: tarjeta.fechaVencimiento,
    orden: tarjeta.orden,
    creadoEn: tarjeta.creadoEn,
    responsables: (tarjeta.responsables ?? []).map(aUsuarioPublico),
    etiquetas: (tarjeta.etiquetas ?? []).map((etiqueta) => ({
      id: etiqueta.id,
      nombre: etiqueta.nombre,
      color: etiqueta.color,
    })),
    checklist: [...(tarjeta.checklist ?? [])]
      .sort((a, b) => a.orden - b.orden || a.id - b.id)
      .map((item) => ({ id: item.id, texto: item.texto, hecho: item.hecho, orden: item.orden })),
    ...(totalComentarios !== undefined ? { totalComentarios } : {}),
  };
}
