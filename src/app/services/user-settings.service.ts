import { Service, signal, Signal, WritableSignal } from '@angular/core';
import { UserSettings } from '../models/user-settings';
import { environment } from '../../environments/environment';
import { ErrorReason } from '../models/error-reason';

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
    units: environment.userDefaultSettings.units as 'metric' | 'imperial'
  };
  private settings: WritableSignal<UserSettings> = signal(this.defaultSettings);
  private isStorageAvailable: boolean = this.checkIsLocalStorageAvailable();

  loadSettingsFromStorage(): UserSettings {
    if (!this.isStorageAvailable) {
      this.settings.set(this.defaultSettings);
      return this.settings();
    }
    try {
      const storedSettings = localStorage.getItem('userSettings');
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings) as unknown;
        if (this.isUserSettings(parsedSettings)) {
          this.settings.set(parsedSettings);
        }
      }
    } catch {
      this.settings.set(this.defaultSettings);
    }
    return this.settings();
  }

  saveSettings(settings: UserSettings): ErrorReason | null {
    this.settings.set(settings);
    if (!this.isUserSettings(settings)) {
      return ErrorReason.InvalidInput;
    }
    this.settings.set(settings);
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
    } catch {
      return ErrorReason.StorageUnavailable;
    }
    return null;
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
      && (settings.units === 'metric' || settings.units === 'imperial');
  }

  private checkIsLocalStorageAvailable(): boolean {
    try {
      const key = '__this_is_only_a_storage_test__';
      localStorage.setItem(key, 'test');
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }
}
