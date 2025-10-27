import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManteleriaCrudComponent } from './manteleria-crud.component';

describe('ManteleriaCrudComponent', () => {
  let component: ManteleriaCrudComponent;
  let fixture: ComponentFixture<ManteleriaCrudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManteleriaCrudComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManteleriaCrudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});