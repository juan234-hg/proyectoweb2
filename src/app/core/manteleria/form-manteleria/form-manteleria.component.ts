import { Component, EventEmitter, Input, OnInit, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';

@Component({
  selector: 'app-form-manteleria',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-manteleria.component.html',
  styleUrls: ['./form-manteleria.component.css']
})
export class FormManteleriaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dbFire = inject(FirebaseService);
  
  @Input() item: any;
  @Input() path: string = '';
  @Output() cerrar = new EventEmitter<void>();

  form!: FormGroup;
  loading = signal(false);
  error = signal<string>('');
  editando = computed(() => !!this.item?.id);

  tiposMantel = [
    'Redondo',
    'Rectangular',
    'Cuadrado',
    'Ovalado'
  ];

  materiales = [
    'Algodón',
    'Poliéster',
    'Lino',
    'Satín',
    'Terciopelo'
  ];

  colores = [
    'Blanco',
    'Marfil',
    'Negro',
    'Rojo',
    'Azul',
    'Verde',
    'Dorado',
    'Plateado'
  ];

  ngOnInit() {
    this.form = this.fb.group({
      tipo: ['', [Validators.required]],
      material: ['', [Validators.required]],
      color: ['', [Validators.required]],
      tamanio: ['', [Validators.required]],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      precioUnitario: [0, [Validators.required, Validators.min(0)]],
      estado: ['Disponible', [Validators.required]],
      descripcion: ['']
    });

    if (this.item) {
      this.form.patchValue(this.item);
    }
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (!control?.errors) return '';

    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['min']) {
      if (field === 'cantidad') return 'La cantidad debe ser mayor o igual a 1';
      if (field === 'precioUnitario') return 'El precio debe ser mayor o igual a 0';
    }
    return '';
  }

  async onSubmit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.error.set('Por favor, corrija los errores en el formulario');
      return;
    }

    this.loading.set(true);
    try {
      const data = this.form.value;
      if (this.editando()) {
        await this.dbFire.edit(PATHFireBase.Manteleria, this.item.id, data);
      } else {
        const id = `MT-${Date.now()}-${Math.floor(Math.random()*1000)}`;
        await this.dbFire.add(PATHFireBase.Manteleria, id, data);
      }
      this.cerrar.emit();
    } catch (error) {
      console.error('Error:', error);
      this.error.set('Ocurrió un error al guardar los datos');
    } finally {
      this.loading.set(false);
    }
  }
}