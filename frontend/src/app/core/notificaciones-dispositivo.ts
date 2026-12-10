/** Permiso local, separado del consentimiento de envío de correo. */
const llave=(id:number)=>`wb_notif_${id}`;
export function notificacionesActivas(id:number){return typeof Notification!=='undefined'&&Notification.permission==='granted'&&localStorage.getItem(llave(id))==='1';}
export async function solicitarNotificaciones(id:number):Promise<string>{
 if(typeof Notification==='undefined'||!window.isSecureContext)return 'No disponible: utiliza HTTPS o localhost y un navegador compatible.';
 try{const p=await Notification.requestPermission();if(p==='granted'){localStorage.setItem(llave(id),'1');return 'Notificaciones activadas en este dispositivo.';}localStorage.removeItem(llave(id));return 'Permiso no concedido. Puedes cambiarlo en los ajustes del sitio.';}catch{return 'No se pudo solicitar el permiso.';}
}
export function detenerNotificaciones(id:number){localStorage.removeItem(llave(id));}
export function notificarDispositivo(id:number,titulo:string,tag:string){if(!notificacionesActivas(id))return;try{new Notification('WorkBoard',{body:titulo,tag:`wb-${id}-${tag}`});}catch{/* El navegador puede no admitir notificaciones sin service worker. */}}
