import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { AppConfigurationService } from './app-configuration.service';

describe('AppConfigurationService', () => {
  let service: AppConfigurationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AppConfigurationService);
  });

  it('should return app configuration from environment', async () => {
    await service.loadConfig();
    expect(service.appId).toBe(environment.appId);
    expect(service.apiUrl).toBe(environment.apiUrl);
    expect(service.iconUrl).toBe(environment.iconUrl);
    expect(service.iconFormat).toBe(environment.iconFormat);
  });
});
