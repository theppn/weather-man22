import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { UserSettingsService } from './user-settings.service';
import { UserSettings } from '../models/user-settings';
import { environment } from '../../environments/environment';
import { ErrorReason } from '../models/error-reason';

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
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function createService(): void {
    service = TestBed.inject(UserSettingsService);
  }

  it('should load default settings when localStorage is empty', () => {
    createService();
    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettingsFromStorage();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
  });

  it('should load default settings when stored data is invalid JSON', () => {
    createService();
    store['userSettings'] = 'invalid JSON';
    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettingsFromStorage();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
  });

  it('should load default settings when reading from localStorage throws', () => {
    createService();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('localStorage is unavailable');
    });

    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettingsFromStorage();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
  });

  it('should load default settings when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('localStorage is unavailable');
    });
    createService();

    const defaultSettings = environment.userDefaultSettings;
    const settings = service.loadSettingsFromStorage();
    expect(settings.displayIcon).toBe(defaultSettings.displayIcon);
    expect(settings.displayTemperature).toBe(defaultSettings.displayTemperature);
    expect(settings.displayDescription).toBe(defaultSettings.displayDescription);
    expect(settings.displayPressure).toBe(defaultSettings.displayPressure);
    expect(settings.displayHumidity).toBe(defaultSettings.displayHumidity);
    expect(settings.displayWind).toBe(defaultSettings.displayWind);
    expect(settings.language).toBe(defaultSettings.language);
    expect(settings.units).toBe(defaultSettings.units);
    expect(Storage.prototype.getItem).not.toHaveBeenCalled();
  });

  it('should load stored settings from localStorage', () => {
    createService();
    const storedSettings: UserSettings = {
      displayIcon: false,
      displayTemperature: false,
      displayDescription: false,
      displayPressure: false,
      displayHumidity: false,
      displayWind: false,
      language: 'fr',
      units: 'imperial'
    };
    store['userSettings'] = JSON.stringify(storedSettings);
    const settings = service.loadSettingsFromStorage();
    expect(settings).toEqual(storedSettings);
  });

  it('should save settings to localStorage', () => {
    createService();
    const savedSettings: UserSettings = {
      displayIcon: false,
      displayTemperature: true,
      displayDescription: true,
      displayPressure: false,
      displayHumidity: true,
      displayWind: true,
      language: 'fr',
      units: 'metric'
    };
    service.saveSettings(savedSettings);
    expect(service.getSettings()()).toEqual(savedSettings);
    expect(store['userSettings']).toBe(JSON.stringify(savedSettings));
  });

  it('should return InvalidInput when settings are invalid', () => {
    createService();
    const invalidSettings = {
      displayIcon: false,
      displayTemperature: true,
      displayDescription: true,
      displayPressure: false,
      displayHumidity: true,
      displayWind: true,
      language: 'de',
      units: 'metric'
    } as unknown as UserSettings;

    expect(service.saveSettings(invalidSettings)).toBe(ErrorReason.InvalidInput);
    expect(store['userSettings']).toBeUndefined();
  });

  it('should return StorageUnavailable when saving fails', () => {
    createService();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('localStorage is unavailable');
    });
    const savedSettings: UserSettings = {
      displayIcon: false,
      displayTemperature: true,
      displayDescription: true,
      displayPressure: false,
      displayHumidity: true,
      displayWind: true,
      language: 'fr',
      units: 'metric'
    };

    expect(service.saveSettings(savedSettings)).toBe(ErrorReason.StorageUnavailable);
  });
});
