import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormSalonComponent } from './form-salon.component';
import { ReactiveFormsModule } from '@angular/forms';
import { FirebaseService } from '../../../services/firebase.service';

describe('FormSalonComponent', () => {
  let component: FormSalonComponent;
  let fixture: ComponentFixture<FormSalonComponent>;
  let firebaseServiceMock: jasmine.SpyObj<FirebaseService>;

  beforeEach(async () => {
  firebaseServiceMock = jasmine.createSpyObj('FirebaseService', ['add', 'edit']);

    await TestBed.configureTestingModule({
      imports: [FormSalonComponent, ReactiveFormsModule],
      providers: [
  { provide: FirebaseService, useValue: firebaseServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FormSalonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.datosFormGroup.get('nombre')?.value).toBe('');
    expect(component.datosFormGroup.get('capacidad')?.value).toBe(50);
    expect(component.datosFormGroup.get('precio')?.value).toBe(0);
    expect(component.datosFormGroup.get('ubicacion')?.value).toBe('');
    expect(component.datosFormGroup.get('disponible')?.value).toBe(true);
  });

  it('should mark form as invalid when empty', () => {
    expect(component.datosFormGroup.valid).toBeFalsy();
  });

  it('should mark form as valid when all required fields are filled', () => {
    component.datosFormGroup.patchValue({
      nombre: 'Salón Principal',
      capacidad: 100,
      precio: 1000,
      ubicacion: 'Primer Piso',
      disponible: true
    });

    expect(component.datosFormGroup.valid).toBeTruthy();
  });

  it('should show error message when required fields are empty', () => {
    const control = component.datosFormGroup.get('nombre');
    control?.setValue('');
    control?.markAsTouched();

    expect(component.hasError('nombre')).toBeTruthy();
    expect(component.getErrorMessage('nombre')).toContain('obligatorio');
  });

  it('should validate minimum length for nombre', () => {
    const control = component.datosFormGroup.get('nombre');
    control?.setValue('ab');
    control?.markAsTouched();

    expect(component.hasError('nombre')).toBeTruthy();
    expect(component.getErrorMessage('nombre')).toContain('caracteres');
  });

  it('should validate minimum value for capacidad', () => {
    const control = component.datosFormGroup.get('capacidad');
    control?.setValue(0);
    control?.markAsTouched();

    expect(component.hasError('capacidad')).toBeTruthy();
    expect(component.getErrorMessage('capacidad')).toContain('mayor o igual a 1');
  });

  it('should validate minimum value for precio', () => {
    const control = component.datosFormGroup.get('precio');
    control?.setValue(-1);
    control?.markAsTouched();

    expect(component.hasError('precio')).toBeTruthy();
    expect(component.getErrorMessage('precio')).toContain('mayor o igual a 0');
  });
});