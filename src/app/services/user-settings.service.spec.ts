import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { UserSettingsService } from './user-settings.service';
import { UserSettings } from '../models/user-settings';
import { environment } from '../../environments/environment';

describe('UserSettingsService', () => {
  let service: UserSettingsService;
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key: string) => {
      return store[key] ?? null;
    });

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key: string, value: string) => {
      store[key] = value;
    });

    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((key: string) => {
      delete store[key];
    });

    TestBed.configureTestingModule({
      providers: [UserSettingsService]
    });
    service = TestBed.inject(UserSettingsService);
  });

  it('should load default settings when localStorage is empty', () => {
    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettings();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
    expect(settings.maxEntries).toBe(defaultSettings.maxEntries);
  });

  it('should load default settings when localStorage contains invalid data', () => {
    store['userSettings'] = 'invalid JSON';
    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettings();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
    expect(settings.maxEntries).toBe(defaultSettings.maxEntries);
  });

  it('should load default settings when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('localStorage is unavailable');
    });

    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettings();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
    expect(settings.maxEntries).toBe(defaultSettings.maxEntries);
  });

  it('should load stored settings from localStorage', () => {
    const storedSettings: UserSettings = {
      displayIcon: false,
      displayTemperature: false,
      displayDescription: false,
      displayPressure: false,
      displayHumidity: false,
      displayWind: false,
      language: 'fr',
      units: 'imperial',
      maxEntries: 10
    };
    store['userSettings'] = JSON.stringify(storedSettings);
    const settings = service.loadSettings();
    expect(settings).toEqual(storedSettings);
  });

  it('should save settings to localStorage', () => {
    const savedSettings: UserSettings = {
      displayIcon: false,
      displayTemperature: true,
      displayDescription: true,
      displayPressure: false,
      displayHumidity: true,
      displayWind: true,
      language: 'fr',
      units: 'metric',
      maxEntries: 20
    };
    service.saveSettings(savedSettings);
    expect(service.getSettings()()).toEqual(savedSettings);
    expect(store['userSettings']).toBe(JSON.stringify(savedSettings));
  });
});
