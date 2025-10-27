import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobiliarioCrudComponent } from './mobiliario-crud.component';

describe('MobiliarioCrudComponent', () => {
  let component: MobiliarioCrudComponent;
  let fixture: ComponentFixture<MobiliarioCrudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MobiliarioCrudComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobiliarioCrudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});