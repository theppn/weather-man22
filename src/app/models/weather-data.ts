interface WeatherData {
  icon: string;
  description: string;
}

interface WindData {
  speed: number;
}

interface MainData {
  temp: number;
  pressure: number;
  humidity: number;
  wind: WindData;
}

export interface OpenWeatherResponse {
  dt: number;
  weather: WeatherData[];
  main: MainData;
  wind: WindData;
}

export interface OpenWeatherData {
  list: Array<OpenWeatherResponse>
}

export interface WeatherFormData {
  city: string;
  countryCode: string;
}
