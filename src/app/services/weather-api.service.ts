import { inject, Service } from '@angular/core';
import { AppConfigurationService } from './app-configuration.service';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { UserSettingsService } from './user-settings.service';

@Service()
export class WeatherApiService {
  private http = inject(HttpClient);
  private appConfigService = inject(AppConfigurationService);
  private userSettingsService = inject(UserSettingsService);

  /**
   * gets forecast
   * @param {string} city
   * @param {string} countryCode
   * @returns {Observable<Object>}
   */
  getForecast(city: string, countryCode: string): Observable<Object> {
    const userSettings = this.userSettingsService.getSettings()();
    const p = {
      'q': city + ',' + countryCode,
      'units': userSettings.units,
      'lang': userSettings.language,
      'APPID': this.appConfigService.appId,
    };
    const url = this.appConfigService.apiUrl;
    return this.http.get(url, { params: p });
  }
}
