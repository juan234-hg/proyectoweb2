import { Component, inject, signal, computed, Input, Output, EventEmitter, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { MobiliarioModel } from '../../../models/mobiliario.model';

@Component({
  selector: 'app-form-mobiliario',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './form-mobiliario.component.html',
  styleUrls: ['./form-mobiliario.component.css']
})
export class FormMobiliarioComponent {
  @Input() item?: MobiliarioModel;
  @Input() path!: string;
  @Output() cerrar = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private dbFire = inject(FirebaseService);

  error = signal<string>('');
  loading = signal(false);
  editando = computed(() => !!this.item?.id);

  datosFormGroup = this.fb.group({
    tipo: ['mesa', [Validators.required]],
    codigo: ['', [Validators.required]],
    estado: ['disponible', [Validators.required]],
    color: ['', [Validators.required]],
    material: ['', [Validators.required]],
    cantidad: [1, [Validators.required, Validators.min(0)]],
    capacidad: [{ value: 4, disabled: false }, [Validators.required, Validators.min(1)]]
  });

  constructor() {
    effect(() => {
      const item = this.item;
      if (item) {
        this.datosFormGroup.patchValue({
          tipo: item.tipo || 'mesa',
          codigo: item.codigo || '',
          estado: item.estado || 'disponible',
          color: item.color || '',
          material: item.material || '',
          cantidad: item.cantidad || 1,
          capacidad: item.capacidad || 4
        });
        this.onTipoChange();
      } else {
        this.datosFormGroup.reset({
          tipo: 'mesa',
          codigo: '',
          estado: 'disponible',
          color: '',
          material: '',
          cantidad: 1,
          capacidad: 4
        });
        this.onTipoChange();
      }
    });
  }

  isMesa(): boolean {
    return this.datosFormGroup.get('tipo')?.value === 'mesa';
  }

  onTipoChange(): void {
    const capacidadControl = this.datosFormGroup.get('capacidad');
    if (this.isMesa()) {
      capacidadControl?.enable();
    } else {
      capacidadControl?.disable();
    }
  }

  guardar(): void {
    if (this.datosFormGroup.invalid) {
      Object.keys(this.datosFormGroup.controls).forEach(key => {
        this.datosFormGroup.get(key)?.markAsTouched();
      });
      this.error.set('Por favor, corrija los errores en el formulario');
      return;
    }

    this.loading.set(true);
    const data = this.datosFormGroup.getRawValue() as MobiliarioModel;
    const pathFinal = this.path === 'mesas' ? PATHFireBase.Mesas : PATHFireBase.Sillas;

    if (this.editando() && this.item?.id) {
      this.dbFire.edit(pathFinal, this.item.id, data);
    } else {
      const uid = uuidv4();
      this.dbFire.add(pathFinal, uid, data);
    }

    this.loading.set(false);
    this.cerrar.emit();
  }

  hasError(field: string): boolean {
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control = this.datosFormGroup.get(field);
    if (!control?.errors) return '';

    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['min']) {
      if (field === 'cantidad') return 'La cantidad debe ser mayor o igual a 0';
      if (field === 'capacidad') return 'La capacidad debe ser mayor o igual a 1';
    }
    return '';
  }
}