import { DatePipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, FormRoot } from '@angular/forms/signals';
import { TranslatePipe, TranslateService, provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom, Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ErrorReason } from '../models/error-reason';
import { OpenWeatherData } from '../models/weather-data';
import { Tab } from '../models/tab';
import { UserSettings } from '../models/user-settings';
import { UserSettingsService } from '../services/user-settings.service';
import { WeatherApiService } from '../services/weather-api.service';
import { HomeComponent } from './home.component';

@Component({
  selector: 'app-tab',
  standalone: true,
  template: ''
})
class TabComponentStub {
  data = input.required<Tab>();
}

@Component({
  selector: 'app-loading',
  standalone: true,
  template: ''
})
class LoadingComponentStub {}

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;

  const weatherApiService = {
    getForecast: vi.fn<(city: string, countryCode: string) => Observable<OpenWeatherData>>(
      () => of({ list: [] })
    ),
    parseOpenWeatherData: vi.fn<(data: OpenWeatherData) => { tabs: Tab[]; error: ErrorReason | null }>(
      () => ({ tabs: [], error: null })
    )
  };

  const userSettings: UserSettings = {
    displayIcon: true,
    displayTemperature: true,
    displayDescription: true,
    displayPressure: true,
    displayHumidity: true,
    displayWind: true,
    language: 'en',
    units: 'metric'
  };
  const userSettingsSignal = signal(userSettings);

  beforeEach(async () => {
    weatherApiService.getForecast.mockReset();
    weatherApiService.getForecast.mockReturnValue(of({ list: [] }));
    weatherApiService.parseOpenWeatherData.mockReset();
    weatherApiService.parseOpenWeatherData.mockReturnValue({ tabs: [], error: null });

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideTranslateService(),
        { provide: WeatherApiService, useValue: weatherApiService },
        { provide: UserSettingsService, useValue: { getSettings: () => userSettingsSignal.asReadonly() } }
      ]
    });
    TestBed.overrideComponent(HomeComponent, {
      set: {
        imports: [TranslatePipe, DatePipe, FormField, FormRoot, TabComponentStub, LoadingComponentStub]
      }
    });
    await TestBed.compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      home: {
        errors: {
          invalidCity: 'Invalid city',
          invalidCountryCode: 'Invalid country code (ex: fr, us, uk)',
          invalidResponse: 'Invalid response',
          requestError: 'Request error'
        }
      }
    });
    await firstValueFrom(translate.use('en'));

    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  function setInputValue(selector: string, value: string): void {
    const inputElement = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
    inputElement.value = value;
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  function submit(): void {
    (fixture.nativeElement.querySelector('#submit') as HTMLButtonElement).click();
    fixture.detectChanges();
  }

  it('marks a missing city invalid and displays its error', () => {
    setInputValue('#country', 'fr');
    submit();

    const cityError = fixture.nativeElement.querySelector('#city').closest('.form-input').querySelector('.form-error');
    const countryError = fixture.nativeElement.querySelector('#country').closest('.form-input').querySelector('.form-error');
    expect(cityError?.textContent).toContain('Invalid city');
    expect(countryError).toBeNull();
    expect(weatherApiService.getForecast).not.toHaveBeenCalled();
  });

  it('marks a missing country code invalid and displays its error', () => {
    setInputValue('#city', 'Paris');
    submit();

    const cityError = fixture.nativeElement.querySelector('#city').closest('.form-input').querySelector('.form-error');
    const countryError = fixture.nativeElement.querySelector('#country').closest('.form-input').querySelector('.form-error');
    expect(cityError).toBeNull();
    expect(countryError?.textContent).toContain('Invalid country code (ex: fr, us, uk)');
    expect(weatherApiService.getForecast).not.toHaveBeenCalled();
  });

  it('submits the location when both required fields are valid', () => {
    setInputValue('#city', 'Paris');
    setInputValue('#country', 'fr');
    submit();

    expect(fixture.nativeElement.querySelectorAll('.form-error')).toHaveLength(0);
    expect(weatherApiService.getForecast).toHaveBeenCalledWith('Paris', 'fr');
  });

  it('displays an invalid-response error when forecast parsing fails', () => {
    weatherApiService.parseOpenWeatherData.mockReturnValue({
      tabs: [],
      error: ErrorReason.InvalidResponse
    });
    setInputValue('#city', 'Paris');
    setInputValue('#country', 'fr');
    submit();

    expect(fixture.nativeElement.textContent).toContain('Invalid response');
  });

  it('displays a request error when the forecast request fails', () => {
    weatherApiService.getForecast.mockReturnValue(throwError(() => new Error('request failed')));
    setInputValue('#city', 'Paris');
    setInputValue('#country', 'fr');
    submit();

    expect(fixture.nativeElement.textContent).toContain('Request error');
    expect(weatherApiService.parseOpenWeatherData).not.toHaveBeenCalled();
  });

  it('fills and submits the Paris shortcut values', () => {
    (fixture.nativeElement.querySelector('#putParis') as HTMLButtonElement).click();

    expect((fixture.nativeElement.querySelector('#city') as HTMLInputElement).value).toBe('Paris');
    expect((fixture.nativeElement.querySelector('#country') as HTMLInputElement).value).toBe('fr');
    expect(weatherApiService.getForecast).toHaveBeenCalledWith('Paris', 'fr');
  });

  it('fills and submits the Montreal shortcut values', () => {
    (fixture.nativeElement.querySelector('#putMontreal') as HTMLButtonElement).click();

    expect((fixture.nativeElement.querySelector('#city') as HTMLInputElement).value).toBe('Montreal');
    expect((fixture.nativeElement.querySelector('#country') as HTMLInputElement).value).toBe('ca');
    expect(weatherApiService.getForecast).toHaveBeenCalledWith('Montreal', 'ca');
  });

  it('disables the location fields while a forecast is loading', () => {
    const pendingForecast = new Subject<OpenWeatherData>();
    weatherApiService.getForecast.mockReturnValue(pendingForecast.asObservable());
    setInputValue('#city', 'Paris');
    setInputValue('#country', 'fr');
    submit();

    expect((fixture.nativeElement.querySelector('#city') as HTMLInputElement).disabled).toBe(true);
    expect((fixture.nativeElement.querySelector('#country') as HTMLInputElement).disabled).toBe(true);
  });

  it('clears the form, errors, tabs, and last-updated date', () => {
    const tab: Tab = { date: 1, elements: [] };
    weatherApiService.parseOpenWeatherData.mockReturnValue({
      tabs: [tab],
      error: ErrorReason.InvalidResponse
    });
    setInputValue('#city', 'Paris');
    setInputValue('#country', 'fr');
    submit();

    expect(fixture.nativeElement.querySelector('app-tab')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.lastUpdated')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Invalid response');

    (fixture.nativeElement.querySelector('#clear') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#city') as HTMLInputElement).value).toBe('');
    expect((fixture.nativeElement.querySelector('#country') as HTMLInputElement).value).toBe('');
    expect(fixture.nativeElement.querySelector('app-tab')).toBeNull();
    expect(fixture.nativeElement.querySelector('.lastUpdated')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Invalid response');
  });
});
