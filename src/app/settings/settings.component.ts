import { Component, inject, signal } from '@angular/core';
import { UserSettingsService } from '../services/user-settings.service';
import { UserSettings } from '../models/user-settings';
import { form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';
import { ErrorReason } from '../models/error-reason';
import { Subject, tap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [TranslatePipe, FormRoot, FormField],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  private translateService = inject(TranslateService);
  private userSettingsService = inject(UserSettingsService);
  protected settings = this.userSettingsService.getSettings();
  private settingsFormData = signal({ ...this.settings() } as UserSettings);
  protected settingsForm = form(this.settingsFormData, (schemaPath) => {
    required(schemaPath.language),
    pattern(schemaPath.language, /^(fr|en)$/),
    required(schemaPath.units)
    pattern(schemaPath.units, /^(metric|imperial)$/)
  });
  protected error = signal<ErrorReason | null>(null);
  protected readonly ErrorReason = ErrorReason;
  protected success = signal<boolean>(false);
  protected submit$ = new Subject<void>();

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
    this.submit$.next();
  }

  onCancel() {
    this.success.set(false);
    this.settingsFormData.set({ ...this.settings() });
  }
}
