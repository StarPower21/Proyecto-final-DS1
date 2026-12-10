import { Component,inject,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router,RouterLink,ActivatedRoute } from '@angular/router';
import { invitacionGuardada } from '../../core/invitacion-a8';
import { WorkboardStore } from '../../core/workboard.store';
@Component({selector:'app-login-page',standalone:true,imports:[FormsModule,RouterLink],template:`
<div class="auth-page"><div class="auth-card"><div class="wb-brand"><span class="wb-logo">✓</span> WorkBoard</div>
<h1>{{reto()?'Verifica tu correo':'Iniciar sesión'}}</h1>
@if(restablecida&&!reto()){<p role="status">Contraseña actualizada. Inicia sesión con la nueva.</p>}
@if(registrado&&!reto()){<p role="status">Cuenta creada. Ingresa con tu correo y contraseña.</p>}
<p class="subtitle">{{reto()?'Escribe el código de seis dígitos enviado a tu correo. Caduca en 10 minutos.':'Ingresa con tu correo y contraseña de WorkBoard.'}}</p>
@if(error()){<div role="alert" class="form-error">{{error()}}</div>}
<form class="auth-form" (ngSubmit)="submit()">
@if(reto()){
<div class="field"><label for="codigo">Código de verificación</label><input id="codigo" name="codigo" [(ngModel)]="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required /></div>
<button class="btn btn-primary btn-block" type="submit" [disabled]="enviando()||codigo.length!==6">{{enviando()?'Verificando…':'Verificar e ingresar'}}</button>
<button class="btn btn-ghost btn-block" type="button" [disabled]="enviando()" (click)="volver()">Volver / solicitar otro código</button><small>Para otro código vuelve a introducir tu contraseña; espera al menos 90 segundos.</small>
}@else{
<div class="field"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" [(ngModel)]="email" autocomplete="email" placeholder="nombre@correo.com" required /></div>
<div class="field"><label for="password">Contraseña</label><input id="password" name="password" [type]="visible() ? 'text' : 'password'" [(ngModel)]="password" autocomplete="current-password" required /></div>
<button type="button" class="btn btn-ghost" [attr.aria-pressed]="visible()" (click)="visible.set(!visible())">{{visible()?'Ocultar contraseña':'Mostrar contraseña'}}</button><p><a routerLink="/recuperar">¿Olvidaste tu contraseña?</a></p>
<button class="btn btn-primary btn-block" type="submit" [disabled]="enviando()">{{enviando()?'Ingresando…':'Iniciar sesión'}}</button>}
</form><p class="auth-footer">¿No tienes cuenta? <a routerLink="/registro">Regístrate</a></p></div></div>`})
export class LoginPage {
 private store=inject(WorkboardStore);private router=inject(Router);private route=inject(ActivatedRoute);
 registrado=this.route.snapshot.queryParamMap.get('registrado')==='1';restablecida=this.route.snapshot.queryParamMap.get('restablecida')==='1';
 email='';password='';codigo='';readonly visible=signal(false);readonly reto=signal('');readonly enviando=signal(false);readonly error=signal('');
 constructor(){const estado=this.router.getCurrentNavigation()?.extras.state;if(typeof estado?.['wbEmail']==='string')this.email=estado['wbEmail'];if(typeof estado?.['wbReto']==='string'&&/^[0-9a-f-]{36}$/i.test(estado['wbReto']))this.reto.set(estado['wbReto']);if(typeof estado?.['wbError']==='string')this.error.set(estado['wbError']);}
 volver(){this.reto.set('');this.codigo='';this.password='';this.error.set('');}
 async submit(){if(this.enviando())return;this.enviando.set(true);this.error.set('');try{
  if(this.reto()){const r=await this.store.verificarCodigo(this.reto(),this.codigo);if(!r.ok){this.error.set(r.error);return;}this.codigo='';void this.router.navigateByUrl(invitacionGuardada()?'/invitacion':'/tableros');return;}
  const r=await this.store.iniciarSesion(this.email,this.password);this.password='';if(!r.ok){this.error.set(r.error);return;}if(r.reto){this.reto.set(r.reto);return;}void this.router.navigateByUrl(invitacionGuardada()?'/invitacion':'/tableros');
 }finally{this.enviando.set(false);}}
}
