/** Date-only legacy values keep their calendar date; instants display in device time. */
export function aFechaLocal(valor:string|null|undefined):string {
  if (!valor) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor+'T23:59';
  const d=new Date(valor);
  if (!Number.isFinite(d.getTime())) return '';
  const local=new Date(d.getTime()-d.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,16);
}
export function aInstante(valor:string):string|null {
  if (!valor) return null;
  const d=new Date(valor);
  return Number.isFinite(d.getTime())?d.toISOString():null;
}
export function avisoActivo(fecha:string|null, minutos:number|null|undefined, ahora:number, completa:boolean):boolean {
  if (!fecha || !fecha.includes('T') || minutos==null || completa) return false;
  const vencimiento=Date.parse(fecha);
  return Number.isFinite(vencimiento) && ahora>=vencimiento-minutos*60000;
}
