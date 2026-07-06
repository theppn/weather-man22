import { Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { AppConfig } from '../models/app-config';

@Service()
export class AppConfigurationService {

  private config: AppConfig = {
    appId: '',
    apiUrl: '',
    iconUrl: '',
    iconFormat: ''
  };

  /**
   * Loads the application configuration from the environment file.
   * Maybe will be extended to load from a remote source in the future.
   */
  loadConfig(): Promise<void> {
    this.config = {
      appId: environment.appId,
      apiUrl: environment.apiUrl,
      iconUrl: environment.iconUrl,
      iconFormat: environment.iconFormat
    };
    return Promise.resolve();
  }

  get appId(): string {
    return this.config.appId;
  }

  get apiUrl(): string {
    return this.config.apiUrl;
  }

  get iconUrl(): string {
    return this.config.iconUrl;
  }

  get iconFormat(): string {
    return this.config.iconFormat;
  }
}
