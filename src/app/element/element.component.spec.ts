import { ComponentFixture, TestBed } from '@angular/core/testing';
import {ElementComponent} from './element.component';

describe('ElementComponent', () => {
  let component: ElementComponent;
  let fixture: ComponentFixture<ElementComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ElementComponent]
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElementComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });
});
