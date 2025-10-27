import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SalonesCrudComponent } from './salones-crud.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FirebaseService } from '../../services/firebase.service';
import { FormCrudComponent } from '../crud/form-crud/form-crud.component';
import { DialogComponent } from '../../shared/dialog/dialog.component';

describe('SalonesCrudComponent', () => {
  let component: SalonesCrudComponent;
  let fixture: ComponentFixture<SalonesCrudComponent>;
  let mockFirebaseService: jasmine.SpyObj<FirebaseService>;

  beforeEach(async () => {
  mockFirebaseService = jasmine.createSpyObj('FirebaseService', ['createResource', 'delete']);
    
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        CommonModule,
        FormCrudComponent,
        DialogComponent
      ],
      declarations: [ ],
      providers: [
        { provide: FirebaseService, useValue: mockFirebaseService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SalonesCrudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty search term', () => {
    expect(component.terminoTemporal()).toBe('');
    expect(component.terminoBusqueda()).toBe('');
  });

  it('should open modal on add', () => {
    component.onAdd();
    expect(component.modal()).toBe(true);
    expect(component.formVisible).toBe(true);
    expect(component.dialogVisible).toBe(false);
    expect(component.itemSelect()).toBeNull();
  });

  it('should calculate pagination correctly', () => {
    // Mock data with 15 items
    const mockData = Array.from({ length: 15 }, (_, i) => ({
      id: `${i}`,
      nombre: `Salon ${i}`,
      capacidad: 100,
      precio: 1000,
      area: 200,
      disponible: true,
      ubicacion: 'Test',
      descripcion: 'Descripcion de prueba'
    }));

    mockFirebaseService.createResource.and.returnValue({
      value: () => ({ data: mockData, error: '' })
    } as any);

    component.elementosPorPagina.set(6);
    const totalPaginas = component.totalPaginas();
    expect(totalPaginas).toBe(3);
  });

  it('should filter salones correctly', () => {
    const mockData = [
      { id: '1', nombre: 'Salon Test', ubicacion: 'Ubicacion A', capacidad: 50, precio: 500, disponible: true, descripcion: 'desc', area: 120 },
      { id: '2', nombre: 'Otro Salon', ubicacion: 'Ubicacion B', capacidad: 30, precio: 300, disponible: true, descripcion: 'desc2', area: 60 }
    ];

    mockFirebaseService.createResource.and.returnValue({
      value: () => ({ data: mockData, error: '' })
    } as any);

    component.terminoTemporal.set('test');
    component.buscar();

    const filtrados = component.salonesFiltrados();
    expect(filtrados.length).toBe(1);
    expect(filtrados[0].nombre).toBe('Salon Test');
  });
});