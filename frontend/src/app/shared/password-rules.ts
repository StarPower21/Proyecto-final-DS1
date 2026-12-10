import { Component,input } from '@angular/core';
export function reglasContrasena(v:string){return [
 {texto:'Mínimo 8 caracteres (recomendados 15 o más)',ok:v.length>=8},
 {texto:'Una letra mayúscula (A–Z)',ok:/[A-Z]/.test(v)},
 {texto:'Una letra minúscula (a–z)',ok:/[a-z]/.test(v)},
 {texto:'Un número (0–9)',ok:/[0-9]/.test(v)},
 {texto:'Un símbolo, por ejemplo ! o #',ok:/[\p{P}\p{S}]/u.test(v)},
 {texto:'Máximo 72 bytes',ok:new TextEncoder().encode(v).length<=72}
 ];}
export function contrasenaValida(v:string){return reglasContrasena(v).every(x=>x.ok);}
@Component({selector:'app-password-rules',standalone:true,template:`<div class="field-hint"><strong>Requisitos de la contraseña</strong><ul style="padding-inline-start:1.3rem;margin:.35rem 0">@for(r of reglas();track r.texto){<li><span aria-hidden="true">{{r.ok?'✓':'○'}}</span> {{r.texto}} <span>{{r.ok?'(cumple)':'(pendiente)'}}</span></li>}</ul></div>`})
export class PasswordRules {readonly valor=input.required<string>();reglas(){return reglasContrasena(this.valor());}}
