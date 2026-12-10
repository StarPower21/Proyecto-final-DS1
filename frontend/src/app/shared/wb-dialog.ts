import {Component, Injectable, inject, signal, effect, viewChild, ElementRef, OnDestroy} from '@angular/core';
import {FormsModule} from '@angular/forms';
@Injectable({providedIn:'root'})
export class WbDialogService {
  readonly solicitud=signal<{mensaje:string;texto:boolean;valor:string;resolver:(v:string|null)=>void}|null>(null);
  preguntar(mensaje:string,valor?:string):Promise<string|null> {
    this.cerrar(null);
    return new Promise(resolver=>this.solicitud.set({mensaje,texto:valor!==undefined,valor:valor??'',resolver}));
  }
  async confirmar(mensaje:string):Promise<boolean> {return (await this.preguntar(mensaje))!==null;}
  cerrar(valor:string|null) {const s=this.solicitud();this.solicitud.set(null);s?.resolver(valor);}
}
@Component({selector:'app-wb-dialog',standalone:true,imports:[FormsModule],styles:[`dialog{width:min(92vw,30rem);background:var(--wb-surface);color:var(--wb-text);border:1px solid var(--wb-border);border-radius:12px;padding:1.25rem;box-shadow:0 12px 40px #0005}dialog::backdrop{background:#0008}.wb-dialog-box{margin:0}`],template:`
<dialog #panel aria-labelledby="wb-confirm-text" (cancel)="$event.preventDefault();dialog.cerrar(null)">@if (dialog.solicitud(); as s) {<form class="wb-dialog-box" (ngSubmit)="dialog.cerrar(s.valor)"><h2 id="wb-confirm-text">{{s.mensaje}}</h2>@if(s.texto){<input class="input" name="valor" [(ngModel)]="s.valor" maxlength="300" aria-label="Nuevo valor" /> }<div class="modal-actions"><button type="button" class="btn btn-secondary" (click)="dialog.cerrar(null)">Cancelar</button><button type="submit" class="btn btn-primary">Confirmar</button></div></form>}</dialog>
`})
export class WbDialog implements OnDestroy {
 readonly dialog=inject(WbDialogService);readonly panel=viewChild<ElementRef<HTMLDialogElement>>('panel');
 constructor(){effect(()=>{const el=this.panel()?.nativeElement;const s=this.dialog.solicitud();if(!el)return;if(s&&!el.open)el.showModal();else if(!s&&el.open)el.close();});}
 ngOnDestroy(){this.dialog.cerrar(null);}
}
