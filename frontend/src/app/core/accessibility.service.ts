import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

export type Tema = 'system' | 'light' | 'dark';
export type Movimiento = 'system' | 'reduced';
export const ACENTOS = ['original','violet','teal','rose','amber','green','cyan','indigo','slate','red','orange'] as const;
export type Acento = typeof ACENTOS[number];
export interface PreferenciasAccesibilidad {
  tema: Tema;
  escala: number;
  contraste: boolean;
  movimiento: Movimiento;
  subrayar: boolean;
  acento: Acento;
  lectura: boolean;
  espaciado: boolean;
}
export const ESCALAS = [100, 112, 125, 150, 175, 200] as const;
export const PREDETERMINADAS: PreferenciasAccesibilidad = {
  tema: 'system', escala: 100, contraste: false, movimiento: 'system', subrayar: false, acento: 'original', lectura: false, espaciado: false,
};
const CLAVE = 'workboard_accessibility_v1';

export function validarPreferencias(raw: unknown): PreferenciasAccesibilidad {
  const p = raw && typeof raw === 'object' ? raw as Partial<PreferenciasAccesibilidad> : {};
  return {
    tema: p.tema === 'light' || p.tema === 'dark' ? p.tema : 'system',
    escala: ESCALAS.some(n => n === p.escala) ? p.escala! : 100,
    contraste: p.contraste === true,
    movimiento: p.movimiento === 'reduced' ? 'reduced' : 'system',
    subrayar: p.subrayar === true,
    acento: ACENTOS.find(a => a === p.acento) ?? 'original',
    lectura: p.lectura === true,
    espaciado: p.espaciado === true,
  };
}

@Injectable({ providedIn: 'root' })
export class AccessibilityService {
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly win = this.doc.defaultView;
  private readonly dark = this.win?.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly reduce = this.win?.matchMedia?.('(prefers-reduced-motion: reduce)');
  private readonly sistemaOscuro = signal(this.dark?.matches ?? false);
  private readonly sistemaReducido = signal(this.reduce?.matches ?? false);
  private readonly estado = signal(this.leer());
  readonly preferencias = this.estado.asReadonly();
  readonly temaActivo = computed(() => this.estado().tema === 'system'
    ? (this.sistemaOscuro() ? 'dark' : 'light') : this.estado().tema);
  readonly movimientoReducido = computed(() => this.estado().movimiento === 'reduced' || this.sistemaReducido());
  readonly guardadoLocal = signal(true);

  constructor() {
    const actualizarSistema = () => {
      this.sistemaOscuro.set(this.dark?.matches ?? false);
      this.sistemaReducido.set(this.reduce?.matches ?? false);
      this.aplicar();
    };
    const sincronizar = (e: StorageEvent) => {
      if (e.key === CLAVE || e.key === null) { this.estado.set(this.leer()); this.aplicar(); }
    };
    this.dark?.addEventListener('change', actualizarSistema);
    this.reduce?.addEventListener('change', actualizarSistema);
    this.win?.addEventListener('storage', sincronizar);
    this.destroyRef.onDestroy(() => {
      this.dark?.removeEventListener('change', actualizarSistema);
      this.reduce?.removeEventListener('change', actualizarSistema);
      this.win?.removeEventListener('storage', sincronizar);
    });
    this.aplicar();
  }

  cambiar(patch: Partial<PreferenciasAccesibilidad>): void {
    this.estado.set(validarPreferencias({ ...this.estado(), ...patch }));
    this.aplicar();
    try {
      if (!this.win) { this.guardadoLocal.set(false); return; }
      this.win.localStorage.setItem(CLAVE, JSON.stringify(this.estado()));
      this.guardadoLocal.set(true);
    } catch { this.guardadoLocal.set(false); }
  }

  restablecer(): void { this.cambiar(PREDETERMINADAS); }

  private leer(): PreferenciasAccesibilidad {
    try { return validarPreferencias(JSON.parse(this.win?.localStorage.getItem(CLAVE) ?? 'null')); }
    catch { return { ...PREDETERMINADAS }; }
  }

  private aplicar(): void {
    const p = this.estado();
    const root = this.doc.documentElement;
    root.dataset['wbTheme'] = this.temaActivo();
    root.dataset['wbContrast'] = p.contraste ? 'high' : 'normal';
    root.dataset['wbMotion'] = this.movimientoReducido() ? 'reduced' : 'normal';
    root.dataset['wbLinks'] = p.subrayar ? 'underline' : 'normal';
    root.dataset['wbAccent'] = p.acento;
    root.dataset['wbReading'] = p.lectura ? 'on' : 'off';
    root.dataset['wbSpacing'] = p.espaciado ? 'on' : 'off';
    root.style.setProperty('--wb-font-scale', `${p.escala}%`);
  }
}
