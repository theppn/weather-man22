import { TestBed } from '@angular/core/testing';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [SettingsComponent]
    })
  );

  it('renders the heading', () => {
    const fixture = TestBed.createComponent(SettingsComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h2')?.textContent).toContain('Settings');
  });
});
