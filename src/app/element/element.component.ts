import {Component, computed, inject, input} from '@angular/core';
import {Element} from '../models/element';
import {environment} from '../../environments/environment';
import { CommonModule } from '@angular/common';
import { UserSettingsService } from '../services/user-settings.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-element',
  templateUrl: './element.component.html',
  styleUrls: ['./element.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslatePipe]
})
export class ElementComponent {
  private userSettingsService = inject(UserSettingsService);
  readonly userSettings = this.userSettingsService.getSettings();
  readonly temperatureUnit = computed(() => this.userSettings().units === 'metric' ? '°C' : '°F');
  readonly iconUrl = environment.iconUrl;
  readonly iconFormat = environment.iconFormat;
  data = input<Element>();
}
