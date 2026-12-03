import { Component, inject, signal } from '@angular/core';
import { WeatherApiService } from '../services/weather-api.service';
import { WeatherFormData } from '../models/weather-data';
import { FormField, FormRoot, disabled, form, required, submit as submitForm } from '@angular/forms/signals';
import { Tab } from '../models/tab';
import { ErrorReason } from '../models/error-reason';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, finalize, Subject, tap } from 'rxjs';
import { DatePipe } from '@angular/common';
import { TabComponent } from '../tab/tab.component';
import { TranslatePipe } from '@ngx-translate/core';
import { LoadingComponent } from '../loading/loading.component';
import { UserSettingsService } from '../services/user-settings.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslatePipe, DatePipe, FormField, FormRoot, TabComponent, LoadingComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  private weatherApiService = inject(WeatherApiService);
  private userSettingsService = inject(UserSettingsService);
  private locationFormData = signal<WeatherFormData>({
    city: '',
    countryCode: ''
  });
  protected locationForm = form(
    this.locationFormData,
    (schemaPath) => {
      required(schemaPath.city);
      disabled(schemaPath.city, { when: () => this.loading() });
      required(schemaPath.countryCode);
      disabled(schemaPath.countryCode, { when: () => this.loading() });
    },
    {
      submission: {
        action: async () => {
          this.submit$.next();
        }
      }
    }
  );
  protected error = signal<ErrorReason | null>(null);
  protected readonly ErrorReason = ErrorReason;
  protected tabs = signal<Array<Tab>>([]);
  protected lastUpdated = signal<number>(0);
  protected userSettings = this.userSettingsService.getSettings();
  protected loading = signal<boolean>(false);
  protected submit$ = new Subject<void>();

  private submitResult = toSignal(this.submit$.pipe(
    exhaustMap(() => {
      this.error.set(null);
      this.loading.set(true);
      return this.weatherApiService.getForecast(
        this.locationForm.city().value(),
        this.locationForm.countryCode().value()
      ).pipe(
        tap(data => {
          this.lastUpdated.set(Date.now());
          const result = this.weatherApiService.parseOpenWeatherData(data);
          this.tabs.set(result.tabs);
          this.error.set(result.error);
        }),
        finalize(() => this.loading.set(false)),
        catchError(err => {
          this.error.set(ErrorReason.RequestFailed);
          return EMPTY;
        })
      );
    })
  ));

  /**
   * triggers submission of location
   * */
  onSubmit() {
    submitForm(this.locationForm);
  }

  /**
   * puts values to quickly test Paris
   */
  putParis() {
    this.locationForm().reset({ city: 'Paris', countryCode: 'fr' });
    this.onSubmit();
  }

  /**
   * puts values to quickly test Montreal
   */
  putMontreal() {
    this.locationForm().reset({ city: 'Montreal', countryCode: 'ca' });
    this.onSubmit();
  }

  /**
   * clears location form
   */
  clear() {
    this.locationForm().reset({ city: '', countryCode: '' });
    this.tabs.set([]);
    this.lastUpdated.set(0);
    this.error.set(null);
  }
}
