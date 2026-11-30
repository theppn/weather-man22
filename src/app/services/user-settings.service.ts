import { Service, signal, Signal, WritableSignal } from '@angular/core';
import { UserSettings } from '../models/user-settings';
import { environment } from '../../environments/environment';

@Service()
export class UserSettingsService {
  private readonly defaultSettings: UserSettings = {
    displayIcon: environment.userDefaultSettings.displayIcon,
    displayTemperature: environment.userDefaultSettings.displayTemperature,
    displayDescription: environment.userDefaultSettings.displayDescription,
    displayPressure: environment.userDefaultSettings.displayPressure,
    displayHumidity: environment.userDefaultSettings.displayHumidity,
    displayWind: environment.userDefaultSettings.displayWind,
    language: environment.userDefaultSettings.language as 'fr' | 'en',
    units: environment.userDefaultSettings.units as 'metric' | 'imperial',
    maxEntries: environment.userDefaultSettings.maxEntries
  };

  private settings: WritableSignal<UserSettings> = signal(this.defaultSettings);

  loadSettings(): UserSettings {
    try {
      const storedSettings = localStorage.getItem('userSettings');
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings) as unknown;
        if (this.isUserSettings(parsedSettings)) {
          this.settings.set(parsedSettings);
        }
      }
    } catch {
      // Keep the in-memory defaults if storage is unavailable or data is invalid.
      alert('Unable to load settings. Browser storage unavailable or data is invalid. Using default settings.');
      this.settings.set(this.defaultSettings);
    }

    return this.settings();
  }

  saveSettings(settings: UserSettings): void {
    this.settings.set(settings);

    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
    } catch {
      alert('Unable to save settings. Please check your browser storage settings.');
      // The settings remain available in memory if storage is unavailable or full.
    }
  }

  getSettings(): Signal<UserSettings> {
    return this.settings.asReadonly();
  }

  private isUserSettings(value: unknown): value is UserSettings {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const settings = value as Partial<UserSettings>;
    return typeof settings.displayIcon === 'boolean'
      && typeof settings.displayTemperature === 'boolean'
      && typeof settings.displayDescription === 'boolean'
      && typeof settings.displayPressure === 'boolean'
      && typeof settings.displayHumidity === 'boolean'
      && typeof settings.displayWind === 'boolean'
      && (settings.language === 'fr' || settings.language === 'en')
      && (settings.units === 'metric' || settings.units === 'imperial')
      && typeof settings.maxEntries === 'number';
  }
}
