import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AccessibilityService } from './core/accessibility.service';
import { WorkboardStore } from './core/workboard.store';
import { AccessibilitySettings } from './shared/accessibility-settings';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AccessibilitySettings],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly store = inject(WorkboardStore);
  readonly accessibility = inject(AccessibilityService);
}
