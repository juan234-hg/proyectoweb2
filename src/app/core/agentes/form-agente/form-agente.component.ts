import { Component, Input, Output, EventEmitter, inject, signal, computed, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { AgenteModel } from '../../../models/agente.model';

@Component({
  selector: 'app-form-agente',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './form-agente.component.html',
  styleUrls: ['./form-agente.component.css']
})
export class FormAgenteComponent implements OnInit, OnChanges {
  @Output() cerrar = new EventEmitter<boolean>();
  @Input() item: AgenteModel | null = null;
  @Input() path?: string;

  private fb = inject(FormBuilder);
  private dbFire = inject(FirebaseService);
  
  error = signal<string>('');
  editando = computed(() => !!this.item?.id);

  datosFormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    apellido: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required]],
    rol: ['vendedor', [Validators.required]],
    activo: [true]
  });

  constructor() {}

  ngOnInit() {
    this.loadFormData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['item'] && changes['item'].currentValue) {
      this.loadFormData();
    }
  }

  private loadFormData() {
    if (this.item) {
      this.datosFormGroup.patchValue({
        nombre: this.item.nombre || '',
        apellido: this.item.apellido || '',
        email: this.item.email || '',
        telefono: this.item.telefono || '',
        rol: this.item.rol || 'vendedor',
        activo: this.item.activo !== undefined ? this.item.activo : true
      });
    }
  }

  guardar() {
    if (this.datosFormGroup.invalid) {
      Object.keys(this.datosFormGroup.controls).forEach(key => {
        const control = this.datosFormGroup.get(key);
        if (control) {
          control.markAsTouched();
        }
      });
      this.error.set('Por favor, corrija los errores en el formulario');
      return;
    }

    const data = this.datosFormGroup.value as AgenteModel;
    
    if (this.editando()) {
      this.dbFire.edit(PATHFireBase.Agentes, this.item!.id!, data);
    } else {
      const uid = uuidv4();
      this.dbFire.add(PATHFireBase.Agentes, uid, data);
    }
    this.cerrar.emit(true);
  }

  hasError(field: string): boolean {
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control = this.datosFormGroup.get(field);
    if (!control?.errors) return '';
    
    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['email']) return 'Ingrese un email válido';
    if (control.errors['minlength']) {
      return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
    }
    return '';
  }
}