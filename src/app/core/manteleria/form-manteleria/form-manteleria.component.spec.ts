import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormManteleriaComponent } from './form-manteleria.component';

describe('FormManteleriaComponent', () => {
  let component: FormManteleriaComponent;
  let fixture: ComponentFixture<FormManteleriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormManteleriaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormManteleriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});