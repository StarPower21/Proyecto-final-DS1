import { PasswordRules,contrasenaValida } from './password-rules';
import { Router } from '@angular/router';
import { solicitarNotificaciones,detenerNotificaciones,notificacionesActivas } from '../core/notificaciones-dispositivo';
import { Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { WorkboardStore } from '../core/workboard.store';
import { WorkboardApiService } from '../core/api/workboard-api.service';
@Component({selector:'app-profile-settings',standalone:true,imports:[FormsModule,PasswordRules],styles:[`
 dialog{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface);color:var(--wb-text);width:min(34rem,92vw);max-height:90dvh;overflow:auto;padding:1.1rem}dialog::backdrop{background:#0008}.profile-form{display:grid;gap:.8rem}.profile-form fieldset{border:1px solid var(--wb-border);border-radius:8px;padding:.65rem}.profile-form label{display:block;margin:.3rem 0}.profile-form input:not([type=checkbox]){width:100%}.profile-form h2{margin:0}`],template:`
<button type="button" class="btn btn-ghost btn-sm" #trigger (click)="abrir()" aria-haspopup="dialog">Mi perfil</button>
<dialog #panel aria-label="Mi perfil" (close)="limpiar();trigger.focus()">
<div class="modal-head"><h2>Mi perfil</h2><button class="icon-btn" type="button" (click)="cerrar()" [disabled]="ocupado()" aria-label="Cerrar perfil">✕</button></div>
@if(error()){<p class="form-error" role="alert">{{error()}}</p>}
@if(mensaje()){<p role="status">{{mensaje()}}</p>}
@if(cargando()){<p role="status">Consultando perfil…</p>}
@else if(listo()){
<form class="profile-form" (ngSubmit)="guardar()">
<fieldset><legend>Información personal</legend>
@if(!nombres&&!apellidos){<small>Nombre actual: {{nombre}}. Puedes separar tus nombres y apellidos sin perder la cuenta.</small>}
<label>Nombres<input class="input" name="nombres" maxlength="100" [(ngModel)]="nombres" autocomplete="given-name" [disabled]="ocupado()" /></label>
<label>Apellidos<input class="input" name="apellidos" maxlength="100" [(ngModel)]="apellidos" autocomplete="family-name" [disabled]="ocupado()" /></label>
<label>Correo registrado<input class="input" [value]="email" readonly /></label><small>{{correoVerificado?'Correo verificado':'Correo aún no verificado' }}. La dirección de acceso se conserva; su cambio requiere verificación de identidad.</small></fieldset>
<fieldset><legend>Notificaciones por correo</legend><label><input type="checkbox" name="invitaciones" [(ngModel)]="correoInvitaciones" [disabled]="ocupado()" /> Invitaciones a tableros</label><label><input type="checkbox" name="recordatorios" [(ngModel)]="correoRecordatorios" [disabled]="ocupado()" /> Recordatorios y avisos de cumplimiento de tarjetas asignadas</label><small>El envío requiere que el administrador active el servicio de correo. Los avisos internos siguen disponibles.</small></fieldset>
<button type="submit" class="btn btn-primary" [disabled]="ocupado()||!nombre.trim()">Guardar perfil</button>
<fieldset><legend>Notificaciones de este dispositivo</legend><button type="button" class="btn btn-secondary" (click)="permisos()">{{dispositivo()?'Desactivar avisos del dispositivo':'Permitir notificaciones del navegador'}}</button><small>Solo con WorkBoard abierto; el navegador solicita permiso. Los correos se gestionan por separado.</small></fieldset>
</form>
<details style="margin-top:1rem"><summary>Seguridad de la cuenta · cambiar contraseña</summary><form class="profile-form" (ngSubmit)="cambiar()">
<label>Contraseña actual<input [type]="visible()?'text':'password'" autocomplete="current-password" name="actual" [(ngModel)]="actual" required [disabled]="ocupado()" /></label>
<label>Nueva contraseña<input [type]="visible()?'text':'password'" autocomplete="new-password" name="nueva" [(ngModel)]="nueva" minlength="8" maxlength="72" required [disabled]="ocupado()" /></label>
<label>Confirmar contraseña<input [type]="visible()?'text':'password'" autocomplete="new-password" name="confirmar" [(ngModel)]="confirmar" required [disabled]="ocupado()" /></label>
<button type="button" class="btn btn-ghost" [attr.aria-pressed]="visible()" (click)="visible.set(!visible())">{{visible()?'Ocultar':'Mostrar'}} contraseñas</button>
<app-password-rules [valor]="nueva" />
<button type="submit" class="btn btn-secondary" [disabled]="ocupado()||!actual||!validaNueva()||nueva!==confirmar">Actualizar contraseña</button>
<button type="button" class="btn btn-ghost" [disabled]="ocupado()" (click)="recuperar()">Olvidé mi contraseña: recuperar por correo</button>
</form></details>
}
</dialog>`})
export class ProfileSettings {
 readonly store=inject(WorkboardStore);private readonly api=inject(WorkboardApiService);private readonly router=inject(Router);readonly dispositivo=signal(false);correoVerificado=false;
 @ViewChild('panel',{static:true}) panel!:ElementRef<HTMLDialogElement>;
 readonly cargando=signal(false);readonly ocupado=signal(false);readonly listo=signal(false);readonly error=signal('');readonly mensaje=signal('');
 nombre='';nombres='';apellidos='';email='';readonly visible=signal(false);validaNueva(){return contrasenaValida(this.nueva);}recuperar(){this.cerrar();void this.router.navigateByUrl('/recuperar');}correoRecordatorios=false;correoInvitaciones=true;actual='';nueva='';confirmar='';
 async abrir(){if(this.panel.nativeElement.open)return;this.limpiar();this.listo.set(false);this.cargando.set(true);this.panel.nativeElement.showModal();try {const d=await firstValueFrom(this.api.perfil());this.nombre=d.nombre;this.nombres=d.nombres??'';this.apellidos=d.apellidos??'';this.email=d.email;this.correoVerificado=d.correoVerificado;this.dispositivo.set(notificacionesActivas(d.id));this.correoInvitaciones=d.correoInvitaciones;this.correoRecordatorios=d.correoRecordatorios;this.listo.set(true);}catch{this.error.set('No se pudo consultar el perfil.');}finally{this.cargando.set(false);}}
 async permisos(){const id=this.store.sesion()?.id;if(!id)return;if(this.dispositivo()){detenerNotificaciones(id);this.dispositivo.set(false);this.mensaje.set('Avisos del dispositivo desactivados.');}else{this.mensaje.set(await solicitarNotificaciones(id));this.dispositivo.set(notificacionesActivas(id));}}
 cerrar(){if(!this.ocupado())this.panel.nativeElement.close();}
 limpiar(){this.actual='';this.nueva='';this.confirmar='';this.visible.set(false);this.error.set('');this.mensaje.set('');}
 async guardar(){if(this.ocupado()||!this.nombre.trim())return;const separados=!!(this.nombres.trim()||this.apellidos.trim());const nombre=separados?[this.nombres.trim(),this.apellidos.trim()].join(' '):this.nombre;if(separados&&(!this.nombres.trim()||!this.apellidos.trim()||nombre.length>100)){this.error.set('Completa ambos campos de nombre; máximo 100 caracteres en total.');return;}this.ocupado.set(true);this.error.set('');this.mensaje.set('');try{if(await this.store.actualizarPerfil({nombre,nombres:separados?this.nombres.trim():undefined,apellidos:separados?this.apellidos.trim():undefined,correoRecordatorios:this.correoRecordatorios,correoInvitaciones:this.correoInvitaciones})){this.nombre=nombre;this.mensaje.set('Perfil actualizado.');}else this.error.set('No se pudo actualizar el perfil.');}finally{this.ocupado.set(false);}}
 async cambiar(){if(this.ocupado()||!this.actual||!this.validaNueva()||this.nueva!==this.confirmar)return;this.ocupado.set(true);this.error.set('');this.mensaje.set('');try{await firstValueFrom(this.api.cambiarContrasena(this.actual,this.nueva));await this.store.cerrarSesion();void this.router.navigateByUrl('/login');}catch(e){const m=(e as {error?:{message?:unknown}})?.error?.message;this.error.set(typeof m==='string'?m:'No se pudo cambiar la contraseña.');}finally{this.actual='';this.nueva='';this.confirmar='';this.ocupado.set(false);}}
}
