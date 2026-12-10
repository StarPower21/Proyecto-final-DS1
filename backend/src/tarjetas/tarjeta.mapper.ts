import { Tarjeta } from './tarjeta.entity';
import { Usuario } from '../usuarios/usuario.entity';
export const aUsuarioPublico = (usuario: Usuario) => ({ id:usuario.id, nombre:usuario.nombre, email:usuario.email });
export function aTarjetaDto(tarjeta: Tarjeta, totalComentarios?: number) {
  return {
    id:tarjeta.id, listaId:tarjeta.listaId, titulo:tarjeta.titulo, descripcion:tarjeta.descripcion,
    fechaVencimiento:tarjeta.fechaVencimiento, fechaInicio:tarjeta.fechaInicio,
    vencimientoConHora:tarjeta.vencimientoConHora, recordatorioMinutos:tarjeta.recordatorioMinutos,
    cumplidaManual:tarjeta.cumplidaManual ?? null,
    orden:tarjeta.orden, creadoEn:tarjeta.creadoEn,
    responsables:(tarjeta.responsables ?? []).map(aUsuarioPublico),
    etiquetas:(tarjeta.etiquetas ?? []).map(e=>({id:e.id,nombre:e.nombre,color:e.color})),
    checklist:[...(tarjeta.checklist ?? [])].sort((a,b)=>a.orden-b.orden || a.id-b.id).map(i=>({id:i.id,texto:i.texto,hecho:i.hecho,orden:i.orden})),
    ...(totalComentarios !== undefined ? {totalComentarios} : {}),
  };
}
