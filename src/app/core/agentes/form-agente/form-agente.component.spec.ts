import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAgenteComponent } from './form-agente.component';

describe('FormAgenteComponent', () => {
  let component: FormAgenteComponent;
  let fixture: ComponentFixture<FormAgenteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormAgenteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormAgenteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});