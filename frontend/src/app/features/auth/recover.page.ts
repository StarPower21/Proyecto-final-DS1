import { Component,inject,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { Location } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { WorkboardApiService } from '../../core/api/workboard-api.service';
import { WorkboardStore } from '../../core/workboard.store';
import { PasswordRules,contrasenaValida } from '../../shared/password-rules';
import { tokenValido } from '../../core/invitacion-a8';
@Component({selector:'app-recover-page',standalone:true,imports:[FormsModule,RouterLink,PasswordRules],template:`
<div class="auth-page"><div class="auth-card"><div class="wb-brand"><span class="wb-logo">✓</span> WorkBoard</div>
<h1>{{token?'Nueva contraseña':'Recuperar contraseña'}}</h1>
<p class="subtitle">{{token?'Crea una nueva contraseña. El enlace es válido durante 15 minutos.':'Introduce tu correo verificado para recibir un enlace de recuperación.'}}</p>
@if(error()){<div class="form-error" role="alert">{{error()}}</div>}@if(mensaje()){<p role="status">{{mensaje()}}</p>}
@if(!terminado()){
<form class="auth-form" (ngSubmit)="submit()">
@if(token){<div class="field"><label for="nueva">Nueva contraseña</label><input id="nueva" name="nueva" [type]="visible()?'text':'password'" [(ngModel)]="nueva" autocomplete="new-password" required maxlength="72"/></div>
<div class="field"><label for="confirmar">Confirmar contraseña</label><input id="confirmar" name="confirmar" [type]="visible()?'text':'password'" [(ngModel)]="confirmar" autocomplete="new-password" required maxlength="72"/></div>
<button class="btn btn-ghost" type="button" [attr.aria-pressed]="visible()" (click)="visible.set(!visible())">{{visible()?'Ocultar':'Mostrar'}} contraseñas</button><app-password-rules [valor]="nueva" />}
@else{<div class="field"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" [(ngModel)]="email" autocomplete="email" required maxlength="150" /></div>}
<button type="submit" class="btn btn-primary btn-block" [disabled]="ocupado()">{{ocupado()?'Procesando…':token?'Restablecer contraseña':'Enviar enlace'}}</button>
</form>}
<p><a routerLink="/login">Volver al inicio de sesión</a></p></div></div>`})
export class RecoverPage {
 private readonly api=inject(WorkboardApiService);private readonly store=inject(WorkboardStore);private readonly router=inject(Router);private readonly location=inject(Location);private readonly route=inject(ActivatedRoute);
 email=this.store.sesion()?.email??'';nueva='';confirmar='';token='';readonly visible=signal(false);readonly error=signal('');readonly mensaje=signal('');readonly ocupado=signal(false);readonly terminado=signal(false);
 constructor(){const t=this.route.snapshot.fragment;if(tokenValido(t))this.token=t;else if(t)this.error.set('Enlace inválido. Solicita otro.');if(t)this.location.replaceState('/recuperar');}
 async submit(){if(this.ocupado())return;this.error.set('');this.mensaje.set('');if(this.token&&(!contrasenaValida(this.nueva)||this.nueva!==this.confirmar)){this.error.set('Revisa los requisitos y confirma la contraseña.');return;}this.ocupado.set(true);try{
 if(this.token){await firstValueFrom(this.api.restablecerContrasena(this.token,this.nueva));this.token='';this.nueva='';this.confirmar='';await this.store.cerrarSesion();void this.router.navigateByUrl('/login?restablecida=1');}
 else{const r=await firstValueFrom(this.api.solicitarRecuperacion(this.email));this.mensaje.set(r.mensaje);this.terminado.set(true);}
 }catch(e){const m=(e as {error?:{message?:unknown}})?.error?.message;this.error.set(typeof m==='string'?m:'No se pudo completar la solicitud.');}finally{this.ocupado.set(false);}}
}
