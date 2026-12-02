import { inject, Service } from '@angular/core';
import { AppConfigurationService } from './app-configuration.service';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { UserSettingsService } from './user-settings.service';
import { OpenWeatherData, OpenWeatherResponse } from '../models/weather-data';
import { Tab } from '../models/tab';
import { Element as WeatherElement } from '../models/element';
import { ErrorReason } from '../models/error-reason';

@Service()
export class WeatherApiService {
  private http = inject(HttpClient);
  private appConfigService = inject(AppConfigurationService);
  private userSettingsService = inject(UserSettingsService);

  /**
   * gets forecast
   * @param {string} city
   * @param {string} countryCode
   * @returns {Observable<OpenWeatherData>}
   */
  getForecast(city: string, countryCode: string): Observable<OpenWeatherData> {
    const userSettings = this.userSettingsService.getSettings()();
    const params = new HttpParams()
      .set('q', `${city},${countryCode}`)
      .set('units', userSettings.units)
      .set('lang', userSettings.language)
      .set('APPID', this.appConfigService.appId);

    const url = this.appConfigService.apiUrl;
    return this.http.get<OpenWeatherData>(url, { params });
  }

  /**
   * checks if OpenWeather format data is valid
   * @param {OpenWeatherData} data
   * @returns
   */
  private isOpenWeatherDataValid(data: OpenWeatherData): boolean {
    if (!data.hasOwnProperty('list')) {
      return false;
    }
    const list = data['list'];
    if (!Array.isArray(list) || list.length !== 40) {
      return false;
    }
    return true;
  }

  /**
   * parses OpenWeather response data
   * @param {OpenWeatherData} data
   * @returns {Tab[]}
   */
  parseOpenWeatherData(data: OpenWeatherData): {tabs: Tab[], error: ErrorReason | null} {
    if (!this.isOpenWeatherDataValid(data)) {
      return { tabs: [], error: ErrorReason.InvalidResponse };
    }
      const tabs: Array<Tab> = [];
      const step = 24 * 3600 * 1000;
      let elements: Array<WeatherElement> = [];

      // sorting by date just in case
      const list = data.list.sort((a: OpenWeatherResponse, b: OpenWeatherResponse) => {
        return a.dt - b.dt;
      });

      let currentDay = new Date(list[0].dt * 1000).setHours(0, 0, 0, 0);
      let currentTab = { date: currentDay, elements: [] } as Tab;

      for (let i = 0; i < list.length; i++) {
          const el = list[i];
          // on next day, push elements to tab, push current tab to tabs and create new tab
          // careful, dt is in s, ms is required
          if (el['dt'] * 1000 > (currentDay + step)) {
            currentTab.elements = elements;
            tabs.push(currentTab);
            elements = [];
            currentDay = currentDay + step;
            currentTab = { date: currentDay, elements: [] } as Tab;
          }
          elements.push({
            date: el.dt * 1000,
            icon: el.weather[0].icon,
            description: el.weather[0].description,
            temp: el.main.temp,
            pressure: el.main.pressure,
            humidity: el.main.humidity,
            windSpeed: el.wind.speed
          });
          // on last element, push everything remaining
          if (i === (list.length - 1)) {
            currentTab.elements = elements;
            tabs.push(currentTab);
          }
        }
        return { tabs, error: null };
  }
}
