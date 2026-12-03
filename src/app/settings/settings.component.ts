import { Component, inject, signal, computed } from '@angular/core';
import { UserSettingsService } from '../services/user-settings.service';
import { UserSettings } from '../models/user-settings';
import { form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';
import { ErrorReason } from '../models/error-reason';
import { Subject, tap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ElementComponent } from '../element/element.component';
import { Element } from '../models/element';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [TranslatePipe, FormRoot, FormField, ElementComponent],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  private translateService = inject(TranslateService);
  private userSettingsService = inject(UserSettingsService);
  protected settings = this.userSettingsService.getSettings();
  protected settingsFormData = signal({ ...this.settings() } as UserSettings);
  protected settingsForm = form(this.settingsFormData, (schemaPath) => {
    required(schemaPath.language);
    pattern(schemaPath.language, /^(fr|en)$/);
    required(schemaPath.units);
    pattern(schemaPath.units, /^(metric|imperial)$/);
  });
  protected error = signal<ErrorReason | null>(null);
  protected readonly ErrorReason = ErrorReason;
  protected success = signal<boolean>(false);
  protected submit$ = new Subject<void>();
  protected readonly dummyElementData = computed(() => {
    return {
    'date': 1796256000,
    'icon': '01d',
    'description': this.settingsFormData().language === 'fr' ? 'ciel dégagé' : 'clear sky',
    'temp': this.settingsFormData().units === 'metric' ? 21 : 69.8,
    'pressure': 1031,
    'humidity': 95,
    'windSpeed': 12
    };
  });

  private submitResult = toSignal(this.submit$.pipe(
    tap(() => {
      const error = this.userSettingsService.saveSettings(this.settingsFormData());
      this.error.set(error);
      if (error === null) {
        this.success.set(true);
        this.translateService.use(this.settingsFormData().language);
      }
    })
  ));

  onSubmit() {
    this.success.set(false);
    this.error.set(null);
    if (this.settingsForm().invalid()) {
      return;
    }
    this.submit$.next();
  }

  onCancel() {
    this.success.set(false);
    this.settingsForm().reset({ ...this.settings() });
  }
}
