export interface UserSettings {
  displayIcon: boolean;
  displayTemperature: boolean;
  displayDescription: boolean;
  displayPressure: boolean;
  displayHumidity: boolean;
  displayWind: boolean;
  language: 'fr' | 'en';
  units: 'metric' | 'imperial';
  maxEntries: number;
}
