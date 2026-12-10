import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { crearTransporteCorreo, transporteDisponible } from './transporte-correo';

/** Servicio independiente: ningún fallo de correo revierte una acción del usuario. */
export class CorreosA6 {
  private readonly logger = new Logger('CorreosA6');
  private timer?: ReturnType<typeof setInterval>;
  private ejecutando = false;
  private detenido = false;
  private transporte?: {sendMail(options:object):Promise<unknown>;close():void};
  constructor(private readonly db:DataSource) {}
  iniciar() {
    if(process.env.MAIL_ENABLED!=='true') return;
    // En testing se exige una lista explícita de correos permitidos. En producción se
    // puede habilitar el envío general solo mediante una segunda opción deliberada.
    if(!transporteDisponible()||(!process.env.MAIL_ALLOWED_RECIPIENTS?.trim() && process.env.MAIL_ALLOW_ALL!=='true')) {
      this.logger.warn('Correo desactivado: faltan credenciales o destinatarios autorizados.'); return;
    }
    try {
      this.transporte=crearTransporteCorreo();
    } catch {this.logger.warn('Correo desactivado: revisa el transporte configurado.');return;}
    this.timer=setInterval(()=>void this.ciclo(),60000);
    this.timer.unref?.();
    void this.ciclo();
  }
  detener(){this.detenido=true;if(this.timer)clearInterval(this.timer);this.transporte?.close();}
  private permitido(email:string) {
    const allow=(process.env.MAIL_ALLOWED_RECIPIENTS??'').split(',').map(e=>e.trim().toLowerCase()).filter(Boolean);
    return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) && !/@(?:ejemplo\.com|example\.(?:com|org|net))$/i.test(email) && (allow.includes(email.toLowerCase())||(!allow.length&&process.env.MAIL_ALLOW_ALL==='true'));
  }
  private async ciclo() {
    if(this.ejecutando||this.detenido||!this.transporte)return;
    this.ejecutando=true;
    try {
      // Un correo por usuario y programación; se omiten tarjetas cumplidas, listas
      // archivadas, miembros retirados y recordatorios vencidos antes de arrancar.
      await this.db.query(`INSERT INTO public.wb_correos(clave,tipo,tablero_id,usuario_id,tarjeta_id,fecha_vencimiento,recordatorio_minutos)
        SELECT 'r:'||t.id||':'||u.id||':'||extract(epoch FROM t.fecha_vencimiento)||':'||t.recordatorio_minutos,
         'recordatorio',b.id,u.id,t.id,t.fecha_vencimiento,t.recordatorio_minutos
        FROM public.tarjetas t JOIN public.listas l ON l.id=t.lista_id
        JOIN public.tableros b ON b.id=l.tablero_id JOIN public.tarjeta_responsables tr ON tr.tarjeta_id=t.id
        JOIN public.usuarios u ON u.id=tr.usuario_id JOIN public.miembros_tablero m ON m.tablero_id=b.id AND m.usuario_id=u.id
        WHERE NOT b.archivado AND NOT b.eliminado AND NOT b.purgado AND NOT l.archivada AND NOT t.archivada AND u.correo_recordatorios AND u.correo_verificado_en IS NOT NULL AND NOT u.acceso_deshabilitado
         AND t.vencimiento_con_hora AND t.recordatorio_minutos IS NOT NULL
         AND now()>=t.fecha_vencimiento-make_interval(mins=>t.recordatorio_minutos) AND now()<=t.fecha_vencimiento+interval '5 minutes'
         AND NOT coalesce(t.cumplida_manual, (EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id) AND NOT EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id AND NOT c.hecho)))
        ON CONFLICT DO NOTHING`);
      // Claim atómico; recuperación de trabajos interrumpidos, con máximo tres intentos.
      await this.db.query(`UPDATE public.wb_correos SET estado='fallido' WHERE estado='enviando' AND siguiente<now() AND intentos>=3`);
      for(let i=0;i<10&&!this.detenido;i++) {
        const jobs=await this.db.query(`WITH candidato AS (SELECT clave FROM public.wb_correos WHERE estado IN ('pendiente','enviando') AND siguiente<=now() AND intentos<3 ORDER BY siguiente,clave LIMIT 1 FOR UPDATE SKIP LOCKED), asignado AS (
          UPDATE public.wb_correos q SET estado='enviando',intentos=intentos+1,siguiente=now()+interval '5 minutes' FROM candidato c WHERE q.clave=c.clave RETURNING q.*) SELECT * FROM asignado`);
        if(!jobs.length) break;
        const job=jobs[0];
        try {
          // Revalidar permisos, preferencias, programación y estado justo antes del envío.
          const rows=await this.db.query(`SELECT u.email,b.nombre AS tablero,t.titulo,t.fecha_vencimiento
            FROM public.wb_correos q JOIN public.usuarios u ON u.id=q.usuario_id JOIN public.tableros b ON b.id=q.tablero_id
            JOIN public.miembros_tablero m ON m.tablero_id=b.id AND m.usuario_id=u.id
            LEFT JOIN public.tarjetas t ON t.id=q.tarjeta_id LEFT JOIN public.listas l ON l.id=t.lista_id
            WHERE q.clave=$1 AND u.correo_verificado_en IS NOT NULL AND NOT u.acceso_deshabilitado AND NOT b.archivado AND NOT b.eliminado AND NOT b.purgado AND
            ((q.tipo='invitacion' AND u.correo_invitaciones AND q.creado_en>now()-interval '24 hours') OR
            (q.tipo='cumplimiento' AND u.correo_recordatorios AND q.creado_en>now()-interval '24 hours' AND NOT l.archivada AND NOT t.archivada AND l.tablero_id=b.id AND EXISTS(SELECT 1 FROM public.tarjeta_responsables tr WHERE tr.tarjeta_id=t.id AND tr.usuario_id=u.id) AND coalesce(t.cumplida_manual,(EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id) AND NOT EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id AND NOT c.hecho)))) OR
            (q.tipo='recordatorio' AND u.correo_recordatorios AND NOT l.archivada AND NOT t.archivada AND l.tablero_id=b.id
              AND t.fecha_vencimiento=q.fecha_vencimiento AND t.recordatorio_minutos=q.recordatorio_minutos AND t.vencimiento_con_hora
              AND now()<=t.fecha_vencimiento+interval '5 minutes'
              AND EXISTS(SELECT 1 FROM public.tarjeta_responsables tr WHERE tr.tarjeta_id=t.id AND tr.usuario_id=u.id)
              AND NOT coalesce(t.cumplida_manual, (EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id) AND NOT EXISTS(SELECT 1 FROM public.checklist_items c WHERE c.tarjeta_id=t.id AND NOT c.hecho)))))`,[job.clave]);
          const x=rows[0];
          if(!x||!this.permitido(x.email)) {await this.db.query("UPDATE public.wb_correos SET estado='omitido' WHERE clave=$1",[job.clave]);continue;}
          const url=process.env.MAIL_APP_URL?.replace(/\/$/,'');
          const link=url&&/^https?:\/\/[^\s]+$/i.test(url)?`\nAbrir WorkBoard: ${url}/tableros/${job.tablero_id}`:'';
          const invitacion=job.tipo==='invitacion';
          await this.transporte.sendMail({from:{name:'WorkBoard',address:process.env.MAIL_USER},to:x.email,subject:invitacion?'Invitación a WorkBoard':job.tipo==='cumplimiento'?'Tarjeta cumplida en WorkBoard':'Recordatorio de WorkBoard',text:invitacion?`Te han añadido al tablero «${x.tablero}». Inicia sesión con tu cuenta registrada.${link}`:job.tipo==='cumplimiento'?`La tarjeta «${x.titulo}» del tablero «${x.tablero}» se marcó como cumplida. Puedes revisarla en WorkBoard.${link}`:`La tarjeta «${x.titulo}» del tablero «${x.tablero}» vence el ${new Date(x.fecha_vencimiento).toLocaleString('es-CO',{timeZone:'America/Bogota'})} (hora Colombia).${link}`});
          await this.db.query("UPDATE public.wb_correos SET estado='enviado' WHERE clave=$1",[job.clave]);
        } catch {
          await this.db.query("UPDATE public.wb_correos SET estado=CASE WHEN intentos>=3 THEN 'fallido' ELSE 'pendiente' END,siguiente=now()+interval '5 minutes' WHERE clave=$1",[job.clave]);
          this.logger.warn('No se pudo enviar un correo; se registró el intento.');
        }
      }
    } catch {this.logger.warn('No se pudo procesar la cola de correo. Revisa migración y permisos.');}
    finally {this.ejecutando=false;}
  }
}
