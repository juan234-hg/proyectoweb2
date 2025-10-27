import { Component, inject, signal, computed, effect, input, output } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { SalonModel } from '../../../models/salon.model';

@Component({
  selector: 'app-form-salon',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './form-salon.component.html',
  styleUrls: ['./form-salon.component.css']
})
export class FormSalonComponent {
  cerrar = output<void>();
  loading = signal(false);
  item = input<SalonModel | null>(null);
  path = input<string>('');
  
  private fb = inject(FormBuilder);
  private dbFire = inject(FirebaseService);

  error = signal<string>('');
  editando = computed(() => !!this.item()?.id);

  // ✅ Formulario reactivo
  datosFormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    capacidad: [50, [Validators.required, Validators.min(1)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    ubicacion: ['', [Validators.required]],
    disponible: [true]
  });

  constructor() {
    // ✅ Reactividad total: si cambia el input "item", el formulario se actualiza
    effect(() => {
      const data = this.item();
      if (data) {
        this.datosFormGroup.patchValue(data);
      } else {
        this.datosFormGroup.reset({
            nombre: '',
            capacidad: 50,
            precio: 0,
            ubicacion: '',
            disponible: true
          });
      }
    });
  }

  guardar() {
    if (this.datosFormGroup.invalid) {
      Object.values(this.datosFormGroup.controls).forEach(control => control.markAsTouched());
      this.error.set('Por favor, corrija los errores en el formulario');
      return;
    }

    const data = this.datosFormGroup.getRawValue() as SalonModel;

    if (this.editando()) {
      this.dbFire.edit(PATHFireBase.Salones, this.item()!.id!, data);
    } else {
      const uid = uuidv4();
      this.dbFire.add(PATHFireBase.Salones, uid, data);
    }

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
    if (control.errors['minlength']) {
      return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
    }
    if (control.errors['min']) {
      if (field === 'capacidad') return 'La capacidad debe ser mayor o igual a 1';
      return 'El valor debe ser mayor o igual a 0';
    }
    return '';
  }
}
