import { Service } from '@angular/core';
import { UserSettings } from '../models/user-settings';
import { environment } from '../../environments/environment';

@Service()
export class UserSettingsService {
  private settings: UserSettings = {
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

  loadSettings(): Promise<UserSettings> {
    return new Promise((resolve) => {
      const storedSettings = localStorage.getItem('userSettings');
      if (storedSettings) {
        this.settings = JSON.parse(storedSettings);
      }
      resolve(this.settings);
    });
  }

  saveSettings(settings: UserSettings): void {
    this.settings = settings;
    localStorage.setItem('userSettings', JSON.stringify(this.settings));
  }

  getSettings(): UserSettings {
    return this.settings;
  }
}
