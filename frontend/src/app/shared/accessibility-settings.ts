import { Component, ElementRef, inject, input, ViewChild, ViewEncapsulation } from '@angular/core';
import { AccessibilityService, ESCALAS, type Acento, type Tema } from '../core/accessibility.service';

@Component({
  selector: 'app-accessibility-settings',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './accessibility.css',
  template: `
    <button #trigger type="button" [class]="invitado() ? 'btn btn-secondary wb-a11y-guest' : 'btn btn-ghost btn-sm wb-a11y-trigger'"
      aria-haspopup="dialog" (click)="abrir()">⚙ Configuración<span class="wb-a11y-sr"> de accesibilidad</span></button>
    <dialog #panel class="wb-a11y-dialog" aria-label="Configuración de apariencia y accesibilidad" (close)="restaurarFoco()" (click)="cerrarFuera($event)">
      <div class="wb-a11y-head">
        <div><h2>Configuración</h2><p class="muted">Apariencia y accesibilidad</p></div>
        <button type="button" class="icon-btn" aria-label="Cerrar configuración" (click)="cerrar()">✕</button>
      </div>
      <div class="wb-a11y-body">
        <fieldset><legend>Tema de la aplicación</legend>
          <div class="wb-a11y-choices">
            @for (op of temas; track op.valor) {
              <button type="button" class="btn btn-secondary" [attr.aria-pressed]="prefs.preferencias().tema === op.valor" (click)="prefs.cambiar({tema:op.valor})">{{ op.nombre }}</button>
            }
          </div>
          <p class="muted">Tema actual: {{ prefs.temaActivo() === 'dark' ? 'Oscuro' : 'Claro' }}. El modo sistema sigue la preferencia del dispositivo.</p>
        </fieldset>
        <fieldset><legend>Color de acento</legend>
          <div class="wb-a11y-choices">
            @for (op of acentos; track op.valor) {
              <button type="button" class="btn btn-secondary" [attr.aria-pressed]="prefs.preferencias().acento === op.valor" (click)="prefs.cambiar({acento:op.valor})"><i aria-hidden="true" [style.background-color]="op.color"></i>{{ op.nombre }}</button>
            }
          </div>
          <p class="muted">No modifica los colores de listas, etiquetas o tarjetas guardados en el tablero.</p>
        </fieldset>
        <fieldset><legend>Tamaño de texto</legend>
          <div class="wb-a11y-choices">
            @for (n of escalas; track n) {
              <button type="button" class="btn btn-secondary" [attr.aria-pressed]="prefs.preferencias().escala === n" (click)="prefs.cambiar({escala:n})">{{n}}%</button>
            }
          </div>
          <p class="muted">También puedes usar el zoom del navegador con Ctrl y + o −.</p>
        </fieldset>
        <fieldset><legend>Lectura e interacción</legend>
          <label class="wb-a11y-check"><input type="checkbox" [checked]="prefs.preferencias().contraste" (change)="prefs.cambiar({contraste:$any($event.target).checked})" /> Mayor contraste</label>
          <label class="wb-a11y-check"><input type="checkbox" [checked]="prefs.preferencias().subrayar" (change)="prefs.cambiar({subrayar:$any($event.target).checked})" /> Subrayar enlaces</label>
          <label class="wb-a11y-check"><input type="checkbox" [checked]="prefs.preferencias().movimiento === 'reduced'" (change)="prefs.cambiar({movimiento:$any($event.target).checked ? 'reduced' : 'system'})" /> Reducir animaciones siempre</label>
          <label class="wb-a11y-check"><input type="checkbox" [checked]="prefs.preferencias().lectura" (change)="prefs.cambiar({lectura:$any($event.target).checked})" /> Tipografía del sistema</label>
          <label class="wb-a11y-check"><input type="checkbox" [checked]="prefs.preferencias().espaciado" (change)="prefs.cambiar({espaciado:$any($event.target).checked})" /> Mayor espaciado de lectura</label>
          <p class="muted">Si no se activa, se respeta la preferencia de movimiento del dispositivo.</p>
        </fieldset>
        <p class="muted" role="status">{{ prefs.guardadoLocal() ? 'Preferencias aplicadas y guardadas en este navegador.' : 'Preferencias aplicadas; el navegador no permitió guardarlas.' }}</p>
      </div>
      <div class="wb-a11y-footer">
        <button type="button" class="btn btn-secondary" (click)="prefs.restablecer()">Restablecer</button>
        <button type="button" class="btn btn-primary" (click)="cerrar()">Listo</button>
      </div>
    </dialog>
  `,
})
export class AccessibilitySettings {
  readonly prefs = inject(AccessibilityService);
  readonly invitado = input(false);
  readonly escalas = ESCALAS;
  readonly temas: {valor:Tema;nombre:string}[] = [{valor:'system',nombre:'Sistema'},{valor:'light',nombre:'Claro'},{valor:'dark',nombre:'Oscuro'}];
  readonly acentos: {valor:Acento;nombre:string;color:string}[] = [{valor:'original',nombre:'Original',color:'#3b82f6'},{valor:'violet',nombre:'Violeta',color:'#7c3aed'},{valor:'teal',nombre:'Verde petróleo',color:'#0f766e'},{valor:'rose',nombre:'Rosa',color:'#be185d'},{valor:'amber',nombre:'Ámbar',color:'#92400e'},{valor:'green',nombre:'Verde bosque',color:'#166534'},{valor:'cyan',nombre:'Cian',color:'#0e7490'},{valor:'indigo',nombre:'Índigo',color:'#4338ca'},{valor:'slate',nombre:'Pizarra',color:'#475569'},{valor:'red',nombre:'Rojo',color:'#b91c1c'},{valor:'orange',nombre:'Naranja',color:'#c2410c'}];
  @ViewChild('panel', { static:true }) private panel!: ElementRef<HTMLDialogElement>;
  @ViewChild('trigger', { static:true }) private trigger!: ElementRef<HTMLButtonElement>;
  abrir(): void { if (!this.panel.nativeElement.open) this.panel.nativeElement.showModal(); }
  cerrar(): void { this.panel.nativeElement.close(); }
  restaurarFoco(): void { this.trigger.nativeElement.focus(); }
  cerrarFuera(e: MouseEvent): void { if (e.target === this.panel.nativeElement) this.cerrar(); }
}
