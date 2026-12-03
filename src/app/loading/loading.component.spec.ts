import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { LoadingComponent } from './loading.component';

describe('LoadingComponent', () => {
  let fixture: ComponentFixture<LoadingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { common: { loading: 'Loading...' } });
    await firstValueFrom(translate.use('en'));

    fixture = TestBed.createComponent(LoadingComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('displays the translated loading text inside the loading-text div', () => {
    const loadingText = fixture.nativeElement.querySelector('.loading-text') as HTMLDivElement;

    expect(loadingText.textContent.trim()).toBe('Loading...');
  });
});
