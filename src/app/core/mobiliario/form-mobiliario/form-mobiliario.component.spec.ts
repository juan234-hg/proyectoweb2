import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormMobiliarioComponent } from './form-mobiliario.component';

describe('FormMobiliarioComponent', () => {
  let component: FormMobiliarioComponent;
  let fixture: ComponentFixture<FormMobiliarioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormMobiliarioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormMobiliarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});