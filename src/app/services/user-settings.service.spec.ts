import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { UserSettingsService } from './user-settings.service';
import { UserSettings } from '../models/user-settings';

describe('UserSettingsService', () => {
  let service: UserSettingsService;
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};

    vi.spyOn(localStorage, 'getItem').mockImplementation((key: string) => {
      return store[key] ?? null;
    });

    vi.spyOn(localStorage, 'setItem').mockImplementation((key: string, value: string) => {
      store[key] = value;
    });

    vi.spyOn(localStorage, 'removeItem').mockImplementation((key: string) => {
      delete store[key];
    });

    TestBed.configureTestingModule({
      providers: [UserSettingsService]
    });
    service = TestBed.inject(UserSettingsService);
  });

  it('should load default settings when localStorage is empty', async () => {
    const settings = await service.loadSettings();
    expect(localStorage.getItem).toHaveBeenCalledWith('userSettings');
    expect(settings.displayIcon).toBe(true);
    expect(settings.displayTemperature).toBe(true);
    expect(settings.displayDescription).toBe(true);
    expect(settings.displayPressure).toBe(true);
    expect(settings.displayHumidity).toBe(true);
    expect(settings.displayWind).toBe(true);
    expect(settings.language).toBe('en');
    expect(settings.units).toBe('metric');
    expect(settings.maxEntries).toBe(40);
  });

  it('should load stored settings from localStorage', async () => {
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
    const settings = await service.loadSettings();
    expect(localStorage.getItem).toHaveBeenCalledWith('userSettings');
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
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'userSettings',
      JSON.stringify(savedSettings)
    );
    expect(service.getSettings()).toEqual(savedSettings);
    expect(store['userSettings']).toBe(JSON.stringify(savedSettings));
  });
});
