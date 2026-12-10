import { Component, Input } from '@angular/core';
import { Usuario } from '../core/models';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    <span
      class="wb-avatar"
      [class.sm]="size === 'sm'"
      [class.lg]="size === 'lg'"
      [style.background]="user.color"
      [title]="user.nombre"
    >
      {{ user.iniciales }}
    </span>
  `,
})
export class Avatar {
  @Input({ required: true }) user!: Usuario;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
}
