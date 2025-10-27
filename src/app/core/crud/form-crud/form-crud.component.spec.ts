import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';

import { FormCrudComponent } from './form-crud.component';
import { FirebaseService } from '../../../services/firebase.service';

describe('FormCrudComponent', () => {
  let component: FormCrudComponent;
  let fixture: ComponentFixture<FormCrudComponent>;
  let firebaseMock: jasmine.SpyObj<FirebaseService>;

  beforeEach(async () => {
    firebaseMock = jasmine.createSpyObj('FirebaseService', ['add', 'edit', 'createResource']);

    await TestBed.configureTestingModule({
      imports: [FormCrudComponent, ReactiveFormsModule],
      providers: [
        { provide: FirebaseService, useValue: firebaseMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormCrudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
