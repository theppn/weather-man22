import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, FormRoot } from '@angular/forms/signals';
import { TranslatePipe, TranslateService, provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { vi, type Mock } from 'vitest';
import { Element } from '../models/element';
import { ErrorReason } from '../models/error-reason';
import { UserSettings } from '../models/user-settings';
import { UserSettingsService } from '../services/user-settings.service';
import { SettingsComponent } from './settings.component';

@Component({
  selector: 'app-element',
  standalone: true,
  template: ''
})
class ElementComponentStub {
  data = input.required<Element>();
  settings = input.required<UserSettings>();
}

describe('SettingsComponent', () => {
  let fixture: ComponentFixture<SettingsComponent>;
  let settings: UserSettings;
  let saveSettings: Mock<(settings: UserSettings) => ErrorReason | null>;

  beforeEach(async () => {
    settings = {
      displayIcon: true,
      displayTemperature: true,
      displayDescription: true,
      displayPressure: true,
      displayHumidity: true,
      displayWind: true,
      language: 'en',
      units: 'metric'
    };
    const settingsSignal = signal(settings);
    saveSettings = vi.fn<(settings: UserSettings) => ErrorReason | null>(() => null);

    await TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        provideTranslateService(),
        {
          provide: UserSettingsService,
          useValue: {
            getSettings: () => settingsSignal.asReadonly(),
            saveSettings
          }
        }
      ]
    });
    TestBed.overrideComponent(SettingsComponent, {
      set: { imports: [TranslatePipe, FormRoot, FormField, ElementComponentStub] }
    });
    await TestBed.compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      common: { errors: { required: 'This field is required.' } },
      settings: {
        errors: {
          invalidInput: 'Invalid input data',
          invalidLanguage: 'Choose English or French.',
          invalidUnits: 'Choose metric or imperial units.',
          storageUnavailable: 'Local storage is not available. Settings cannot be saved persistently.'
        },
        success: 'Settings saved successfully.'
      }
    });
    await firstValueFrom(translate.use('en'));

    fixture = TestBed.createComponent(SettingsComponent);
    fixture.detectChanges();
  });

  function changeSelectValue(selector: string, value: string): void {
    const select = fixture.nativeElement.querySelector(selector) as HTMLSelectElement;
    if (!Array.from(select.options).some(option => option.value === value)) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    }

    select.value = value;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
  }

  function submit(): void {
    (fixture.nativeElement.querySelector('#submit') as HTMLButtonElement).click();
    fixture.detectChanges();
  }

  it('is valid when language and units match their supported patterns', () => {
    expect(fixture.nativeElement.querySelector('#language').closest('.form-input').querySelector('.form-error')).toBeNull();
    expect(fixture.nativeElement.querySelector('#units').closest('.form-input').querySelector('.form-error')).toBeNull();
  });

  it('rejects unsupported language values, displays an error, and does not submit', () => {
    changeSelectValue('#language', 'xx');

    const error = fixture.nativeElement.querySelector('#language').closest('.form-input').querySelector('.form-error');
    expect(error.textContent).toContain('Choose English or French.');

    submit();
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it('rejects unsupported unit values, displays an error, and does not submit', () => {
    changeSelectValue('#units', 'kelvin');

    const error = fixture.nativeElement.querySelector('#units').closest('.form-input').querySelector('.form-error');
    expect(error.textContent).toContain('Choose metric or imperial units.');

    submit();
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it('submits valid settings and displays the success message', () => {
    submit();

    expect(saveSettings).toHaveBeenCalledWith(settings);
    expect(fixture.nativeElement.querySelector('.form-success')?.textContent).toContain('Settings saved successfully.');
  });

  it('displays the service invalid-input error', () => {
    saveSettings.mockReturnValue(ErrorReason.InvalidInput);

    submit();

    expect(fixture.nativeElement.textContent).toContain('Invalid input data');
  });

  it('displays the service storage-unavailable error', () => {
    saveSettings.mockReturnValue(ErrorReason.StorageUnavailable);

    submit();

    expect(fixture.nativeElement.textContent).toContain('Local storage is not available. Settings cannot be saved persistently.');
  });

  it('resets modified settings to their initial values when cancelled', () => {
    changeSelectValue('#language', 'fr');
    changeSelectValue('#units', 'imperial');
    (fixture.nativeElement.querySelector('#displayIcon') as HTMLInputElement).click();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('#cancel') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#language') as HTMLSelectElement).value).toBe(settings.language);
    expect((fixture.nativeElement.querySelector('#units') as HTMLSelectElement).value).toBe(settings.units);
    expect((fixture.nativeElement.querySelector('#displayIcon') as HTMLInputElement).checked).toBe(settings.displayIcon);
  });
});
