import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { ErrorReason } from '../models/error-reason';
import { OpenWeatherData, OpenWeatherResponse } from '../models/weather-data';
import { UserSettings } from '../models/user-settings';
import { AppConfigurationService } from './app-configuration.service';
import { UserSettingsService } from './user-settings.service';
import { WeatherApiService } from './weather-api.service';

const sampleWeatherResponse: OpenWeatherResponse = {
  dt: 1_700_000_000,
  weather: [{ icon: '01d', description: 'clear sky' }],
  main: { temp: 18, pressure: 1013, humidity: 65, wind: { speed: 5 } },
  wind: { speed: 5 }
};

function weatherDataWithCount(count: number): OpenWeatherData {
  const intervalInSeconds = 3 * 60 * 60;
  return {
    list: Array.from({ length: count }, (_, index) => ({
      ...sampleWeatherResponse,
      dt: sampleWeatherResponse.dt + index * intervalInSeconds
    }))
  };
}

describe('WeatherApiService', () => {
  let service: WeatherApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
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

    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AppConfigurationService,
        WeatherApiService,
        { provide: UserSettingsService, useValue: { getSettings: () => userSettingsSignal.asReadonly() } }
      ]
    });

    await TestBed.inject(AppConfigurationService).loadConfig();
    service = TestBed.inject(WeatherApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('sends a GET request with the configured URL and user settings parameters', async () => {
    const expectedResponse: OpenWeatherData = { list: [] };
    const responsePromise = firstValueFrom(service.getForecast('Paris', 'fr'));
    const request = httpTestingController.expectOne(candidate => candidate.url === environment.apiUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.url).toBe(environment.apiUrl);
    expect(request.request.params.get('q')).toBe('Paris,fr');
    expect(request.request.params.get('units')).toBe('metric');
    expect(request.request.params.get('lang')).toBe('en');
    expect(request.request.params.get('APPID')).toBe(environment.appId);

    request.flush(expectedResponse);
    await expect(responsePromise).resolves.toEqual(expectedResponse);
  });

  it('parses valid weather data into tabs with no error', () => {
    const data = weatherDataWithCount(40);
    const expectedDayCount = new Set(
      data.list.map(response => new Date(response.dt * 1000).setHours(0, 0, 0, 0))
    ).size;
    const result = service.parseOpenWeatherData(data);
    const elements = result.tabs.flatMap(tab => tab.elements);

    expect(result.error).toBeNull();
    expect(Array.isArray(result.tabs)).toBe(true);
    expect(result.tabs).toHaveLength(expectedDayCount);
    expect(result.tabs[0].date).toBe(new Date(sampleWeatherResponse.dt * 1000).setHours(0, 0, 0, 0));
    expect(elements).toHaveLength(40);
    expect(elements[0]).toEqual({
      date: sampleWeatherResponse.dt * 1000,
      icon: '01d',
      description: 'clear sky',
      temp: 18,
      pressure: 1013,
      humidity: 65,
      windSpeed: 5
    });
  });

  it('returns InvalidResponse when the data has no list property', () => {
    const data: unknown = {};
    const result = service.parseOpenWeatherData(data as OpenWeatherData);

    expect(result).toEqual({ tabs: [], error: ErrorReason.InvalidResponse });
  });

  it('returns InvalidResponse when list is not an array', () => {
    const result = service.parseOpenWeatherData({ list: null } as unknown as OpenWeatherData);

    expect(result).toEqual({ tabs: [], error: ErrorReason.InvalidResponse });
  });

  it('returns InvalidResponse when list has fewer than 40 entries', () => {
    const result = service.parseOpenWeatherData(weatherDataWithCount(39));

    expect(result).toEqual({ tabs: [], error: ErrorReason.InvalidResponse });
  });

  it('returns InvalidResponse when list has more than 40 entries', () => {
    const result = service.parseOpenWeatherData(weatherDataWithCount(41));

    expect(result).toEqual({ tabs: [], error: ErrorReason.InvalidResponse });
  });
});
