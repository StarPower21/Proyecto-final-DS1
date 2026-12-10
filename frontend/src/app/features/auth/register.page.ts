import { Component,inject,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router,RouterLink } from '@angular/router';
import { PasswordRules,contrasenaValida } from '../../shared/password-rules';
import { invitacionGuardada } from '../../core/invitacion-a8';
import { WorkboardStore } from '../../core/workboard.store';
@Component({selector:'app-register-page',standalone:true,imports:[FormsModule,RouterLink,PasswordRules],template:`
<div class="auth-page"><div class="auth-card"><div class="wb-brand"><span class="wb-logo">✓</span> WorkBoard</div><h1>Crear cuenta</h1>
<p class="subtitle">Regístrate con Gmail, Outlook, iCloud o tu correo institucional. Crea una contraseña exclusiva de WorkBoard.</p>
@if(error()){<div class="form-error" role="alert">{{error()}}</div>}
<form class="auth-form" (ngSubmit)="submit()">
<div class="field"><label for="nombres">Nombres</label><input id="nombres" name="nombres" [(ngModel)]="nombres" maxlength="100" autocomplete="given-name" required /></div>
<div class="field"><label for="apellidos">Apellidos</label><input id="apellidos" name="apellidos" [(ngModel)]="apellidos" maxlength="100" autocomplete="family-name" required /></div>
<div class="field"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" [(ngModel)]="email" maxlength="150" autocomplete="email" required /></div>
<div class="field"><label for="password">Contraseña de WorkBoard</label><input id="password" name="password" [type]="visible() ? 'text' : 'password'" [(ngModel)]="password" minlength="8" maxlength="72" autocomplete="new-password" required /></div>
<div class="field"><label for="confirm">Confirmar contraseña</label><input id="confirm" name="confirm" [type]="visible() ? 'text' : 'password'" [(ngModel)]="confirm" maxlength="72" autocomplete="new-password" required /></div>
<button type="button" class="btn btn-ghost" [attr.aria-pressed]="visible()" (click)="visible.set(!visible())">{{visible()?'Ocultar contraseñas':'Mostrar contraseñas'}}</button>
<app-password-rules [valor]="password" />
@if(invited){<p role="status">Usa exactamente la dirección que recibió la invitación. Después inicia sesión y acéptala.</p>}
<small>Usaremos tu correo para identificar tu cuenta y, si se habilita la verificación, enviar códigos de acceso. Las notificaciones de colaboración se activan desde Mi perfil. Solo registra una dirección que controles.</small>
<label><input type="checkbox" name="consentimiento" [(ngModel)]="consentimiento" required /> Entiendo el uso de mi correo para la cuenta y la verificación de acceso.</label>
<button class="btn btn-primary btn-block" type="submit" [disabled]="enviando()||!consentimiento">{{enviando()?'Creando cuenta…':'Registrarse'}}</button></form><p class="auth-footer">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p></div></div>`})
export class RegisterPage {
 private store=inject(WorkboardStore);private router=inject(Router);nombres='';apellidos='';email='';password='';confirm='';readonly visible=signal(false);readonly invited=!!invitacionGuardada();consentimiento=false;readonly error=signal('');readonly enviando=signal(false);
 async submit(){if(this.enviando()||!this.consentimiento)return;this.error.set('');const nombre=[this.nombres.trim(),this.apellidos.trim()].join(' ');if(!this.nombres.trim()||!this.apellidos.trim()||nombre.length>100){this.error.set('Completa nombres y apellidos (máximo 100 caracteres en total).');return;}if(!contrasenaValida(this.password)){this.error.set('La contraseña no cumple todos los requisitos.');return;}this.enviando.set(true);try{const r=await this.store.registrar(nombre,this.email,this.password,this.confirm,this.nombres.trim(),this.apellidos.trim());if(!r.ok){this.error.set(r.error);return;}if(this.store.modoApi){
 const inicio=await this.store.iniciarSesion(this.email,this.password);
 this.password='';this.confirm='';
 if(inicio.ok&&inicio.reto){void this.router.navigate(['/login'],{queryParams:{registrado:1},state:{wbReto:inicio.reto,wbEmail:this.email}});return;}
 if(!inicio.ok){void this.router.navigate(['/login'],{queryParams:{registrado:1},state:{wbEmail:this.email,wbError:inicio.error}});return;}
 void this.router.navigateByUrl(this.invited?'/invitacion':'/tableros');return;
 }this.password='';this.confirm='';void this.router.navigateByUrl('/tableros');}finally{this.enviando.set(false);}}
}
