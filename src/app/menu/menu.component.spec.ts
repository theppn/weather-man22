import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  let fixture: ComponentFixture<MenuComponent>;
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    const router = { navigate: vi.fn() };
    navigate = router.navigate;

    await TestBed.configureTestingModule({
      imports: [MenuComponent],
      providers: [
        { provide: Router, useValue: router },
        provideTranslateService()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MenuComponent);
    fixture.detectChanges();
  });

  it('navigates to home when the home button is clicked', () => {
    (fixture.nativeElement.querySelector('#menu-home') as HTMLButtonElement).click();

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/home']);
  });

  it('navigates to settings when the settings button is clicked', () => {
    (fixture.nativeElement.querySelector('#menu-settings') as HTMLButtonElement).click();

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/settings']);
  });
});
