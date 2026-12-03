import { CommonModule, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, input, signal, WritableSignal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Element } from '../models/element';
import { Tab } from '../models/tab';
import { UserSettings } from '../models/user-settings';
import { UserSettingsService } from '../services/user-settings.service';
import { TabComponent } from './tab.component';

registerLocaleData(localeFr);

@Component({
  selector: 'app-element',
  standalone: true,
  template: ''
})
class ElementComponentStub {
  data = input.required<Element>();
  settings = input.required<UserSettings>();
}

describe('TabComponent', () => {
  let fixture: ComponentFixture<TabComponent>;
  let settingsSignal: WritableSignal<UserSettings>;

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

  const element: Element = {
    date: new Date(2024, 0, 15, 13, 5).getTime(),
    icon: '04d',
    description: 'scattered clouds',
    temp: 18,
    pressure: 1013,
    humidity: 65,
    windSpeed: 5
  };

  const data: Tab = {
    date: new Date(2024, 0, 15).getTime(),
    elements: [element]
  };

  beforeEach(() => {
    settingsSignal = signal(settings);
    TestBed.configureTestingModule({
      imports: [TabComponent],
      providers: [
        {
          provide: UserSettingsService,
          useValue: { getSettings: () => settingsSignal.asReadonly() }
        }
      ]
    });
    TestBed.overrideComponent(TabComponent, {
      set: { imports: [CommonModule, ElementComponentStub] }
    });

    fixture = TestBed.createComponent(TabComponent);
  });

  it('only displays the tab when data is provided', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.tab-container')).toBeNull();

    fixture.componentRef.setInput('data', data);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.tab-container')).not.toBeNull();
  });

  it('displays the date in the language selected in user settings', () => {
    fixture.componentRef.setInput('data', data);
    fixture.detectChanges();

    const dateButton = fixture.nativeElement.querySelector('.tab-title-container') as HTMLButtonElement;
    expect(dateButton.textContent.trim().replace(/\s+/g, ' ')).toBe('Monday, January 15, 2024');

    settingsSignal.set({ ...settings, language: 'fr' });
    fixture.detectChanges();
    expect(dateButton.textContent.trim().replace(/\s+/g, ' ')).toBe('lundi 15 janvier 2024');
  });

  it('shows the blank div while the tab is collapsed and the info container when expanded', () => {
    fixture.componentRef.setInput('data', data);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.blank')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.tab-info-container')).toBeNull();

    (fixture.nativeElement.querySelector('.tab-title-container') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.blank')).toBeNull();
    expect(fixture.nativeElement.querySelector('.tab-info-container')).not.toBeNull();
  });

  it('passes element data and current user settings to the child component', () => {
    fixture.componentRef.setInput('data', data);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.tab-title-container') as HTMLButtonElement).click();
    fixture.detectChanges();

    const child = fixture.debugElement.query(By.directive(ElementComponentStub)).componentInstance as ElementComponentStub;
    expect(child.data()).toBe(element);
    expect(child.settings()).toBe(settingsSignal());
  });
});
