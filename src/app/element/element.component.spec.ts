import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ElementComponent } from './element.component';
import { Element } from '../models/element';
import { UserSettings } from '../models/user-settings';

registerLocaleData(localeFr);

describe('ElementComponent', () => {
  let fixture: ComponentFixture<ElementComponent>;

  const data: Element = {
    date: new Date(2024, 0, 15, 13, 5).getTime(),
    icon: '04d',
    description: 'scattered clouds',
    temp: 18,
    pressure: 1013,
    humidity: 65,
    windSpeed: 5
  };

  const settings: UserSettings = {
    displayIcon: true,
    displayTemperature: true,
    displayDescription: true,
    displayPressure: true,
    displayHumidity: true,
    displayWind: true,
    language: 'en',
    units: 'metric'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ElementComponent],
      providers: [provideTranslateService()]
    });

    fixture = TestBed.createComponent(ElementComponent);
    fixture.componentRef.setInput('data', data);
    fixture.componentRef.setInput('settings', settings);
  });

  function render(overrides: Partial<UserSettings> = {}): HTMLElement {
    fixture.componentRef.setInput('settings', { ...settings, ...overrides });
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should create', () => {
    expect(fixture.componentInstance).toBeDefined();
  });

  it('displays the time in the language selected in user settings', () => {
    const english = render({ language: 'en' });
    expect(english.querySelector('.element-time-container h2')?.textContent?.trim().replace(/\s+/g, ' ')).toBe('1:05 PM');

    const french = render({ language: 'fr' });
    expect(french.querySelector('.element-time-container h2')?.textContent?.trim()).toBe('13:05');
  });

  it('displays temperature using the selected units', () => {
    expect(render({ units: 'metric' }).querySelector('.element-icon-container h3')?.textContent?.trim()).toBe('18°C');
    expect(render({ units: 'imperial' }).querySelector('.element-icon-container h3')?.textContent?.trim()).toBe('18°F');
  });

  it('shows or hides the weather icon according to user settings', () => {
    expect(render({ displayIcon: true }).querySelector('.element-icon-container img')).not.toBeNull();
    expect(render({ displayIcon: false }).querySelector('.element-icon-container img')).toBeNull();
  });

  it('shows or hides the temperature according to user settings', () => {
    expect(render({ displayTemperature: true }).querySelector('.element-icon-container h3')).not.toBeNull();
    expect(render({ displayTemperature: false }).querySelector('.element-icon-container h3')).toBeNull();
  });

  it.each([
    ['displayDescription', 'scattered clouds'],
    ['displayPressure', '1013hPa'],
    ['displayHumidity', '65%'],
    ['displayWind', '5m/s']
  ] as const)('shows or hides %s according to user settings', (setting, value) => {
    expect(render().textContent).toContain(value);
    expect(render({ [setting]: false }).textContent).not.toContain(value);
  });

  it('hides the details section when all detail settings are disabled', () => {
    const element = render({
      displayDescription: false,
      displayPressure: false,
      displayHumidity: false,
      displayWind: false
    });
    expect(element.querySelector('.element-detail-container')).toBeNull();
  });
});
