import { Component, inject, signal } from '@angular/core';
import { WeatherApiService } from '../services/weather-api.service';
import { WeatherFormData } from '../models/weather-data';
import { FormField, form, required } from '@angular/forms/signals';
import { Tab } from '../models/tab';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, exhaustMap, filter, finalize, Subject, switchMap, tap } from 'rxjs';
import { DatePipe } from '@angular/common';
import { TabComponent } from '../tab/tab.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [DatePipe, FormField, TabComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  private weatherApiService = inject(WeatherApiService);
  private locationFormData = signal<WeatherFormData>({
    city: '',
    countryCode: ''
  });
  protected locationForm = form(this.locationFormData, (schemaPath) => {
    required(schemaPath.city, { message: 'City is required' });
    required(schemaPath.countryCode, { message: 'Country code is required' });
  });
  protected error = signal<string>('');
  protected tabs = signal<Array<Tab>>([]);
  protected lastUpdated = signal<number>(0);
  protected loading = signal<boolean>(false);
  protected submit$ = new Subject<void>();

  private submitResult = toSignal(this.submit$.pipe(
    exhaustMap(() => {
      this.error.set('');
      this.loading.set(true);
      return this.weatherApiService.getForecast(
        this.locationForm.city().value(),
        this.locationForm.countryCode().value()
      ).pipe(
        tap(data => {
          this.lastUpdated.set(Date.now());
          this.tabs.set(this.weatherApiService.parseOpenWeatherData(data));
        }),
        finalize(() => this.loading.set(false)),
        catchError(err => {
          this.error.set('Erreur de requête');
          console.error('Error fetching weather data:', err);
          return EMPTY;
        })
      );
    })
  ));

  /**
   * triggers submission of location
   * */
  onSubmit() {
    this.submit$.next();
  }

  /**
   * puts values to quickly test Paris
   */
  putParis() {
    this.locationForm().value.set({ city: 'Paris', countryCode: 'fr' });
    this.onSubmit();
  }

  /**
   * clears location form
   */
  clear() {
    this.locationForm().value.set({ city: '', countryCode: '' });
    this.locationForm().reset();
    this.tabs.set([]);
    this.lastUpdated.set(0);
    this.error.set('');
  }
}
