import {Component, computed, input} from '@angular/core';
import {Element} from '../models/element';
import {environment} from '../../environments/environment';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { UserSettings } from '../models/user-settings';

@Component({
  selector: 'app-element',
  templateUrl: './element.component.html',
  styleUrls: ['./element.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslatePipe]
})
export class ElementComponent {
  readonly temperatureUnit = computed(() => this.settings().units === 'metric' ? '°C' : '°F');
  readonly iconUrl = environment.iconUrl;
  readonly iconFormat = environment.iconFormat;
  data = input.required<Element>();
  settings = input.required<UserSettings>();
}
