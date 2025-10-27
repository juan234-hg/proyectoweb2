import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { SalonModel } from '../../models/salon.model';
import { FormSalonComponent } from './form-salon/form-salon.component';
import { DialogComponent } from '../../shared/dialog/dialog.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-salones-crud',
  standalone: true,
  imports: [FormSalonComponent, DialogComponent, FormsModule, CommonModule],
  templateUrl: './salones-crud.component.html',
  styleUrls: ['./salones-crud.component.css']
})
export class SalonesCrudComponent {
  private dbFire = inject(FirebaseService);
  path = PATHFireBase.Salones;

  // Estado general
  error = signal<string | undefined>('');
  salonesResource = this.dbFire.createResource(PATHFireBase.Salones);

  // Búsqueda controlada
  terminoTemporal = signal('');
  terminoBusqueda = signal('');

  // Paginación
  indiceInicial = signal(0);
  elementosPorPagina = signal(6);

  // Modal y formularios
  modal = signal<boolean>(false);
  idSelect = '';
  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<SalonModel | null>(null);

  // Computado: salones filtrados y paginados
  salonesFiltrados = computed(() => {
    const todos = this.salonesResource.value()?.data ?? [];
    const filtro = this.terminoBusqueda().toLowerCase();

    const filtrados = filtro
      ? todos.filter((s: SalonModel) =>
          s.nombre?.toLowerCase().includes(filtro) ||
          s.ubicacion?.toLowerCase().includes(filtro)
        )
      : todos;

    const inicio = this.indiceInicial();
    const fin = inicio + this.elementosPorPagina();
    return filtrados.slice(inicio, fin);
  });

  // Total de registros filtrados
  totalFiltrados = computed(() => {
    const todos = this.salonesResource.value()?.data ?? [];
    const filtro = this.terminoBusqueda().toLowerCase();

    return filtro
      ? todos.filter((s: SalonModel) =>
          s.nombre?.toLowerCase().includes(filtro) ||
          s.ubicacion?.toLowerCase().includes(filtro)
        ).length
      : todos.length;
  });

  // Página actual (1-based)
  paginaActual = computed(() =>
    Math.floor(this.indiceInicial() / this.elementosPorPagina()) + 1
  );

  // Total de páginas
  totalPaginas = computed(() =>
    Math.ceil(this.totalFiltrados() / this.elementosPorPagina())
  );

  // Lista de páginas visibles (máximo 5)
  paginas = computed(() => {
    const total = this.totalPaginas();
    const actual = this.paginaActual();
    const inicio = Math.max(actual - 2, 1);
    const fin = Math.min(inicio + 4, total);
    const lista: number[] = [];
    for (let i = inicio; i <= fin; i++) {
      lista.push(i);
    }
    return lista;
  });

  constructor() {
    effect(() => {
      this.error.set(this.salonesResource.value()?.error);
    });
  }

  buscar() {
    this.terminoBusqueda.set(this.terminoTemporal());
    this.indiceInicial.set(0);
  }

  alCambiarPagina(evento: { first: number; rows: number }) {
    this.indiceInicial.set(evento.first);
    this.elementosPorPagina.set(evento.rows);
  }

  irAPagina(pagina: number) {
    const total = this.totalPaginas();
    if (pagina < 1 || pagina > total) return;
    const nuevoIndice = (pagina - 1) * this.elementosPorPagina();
    this.indiceInicial.set(nuevoIndice);
  }

  esPrimeraPagina() {
    return this.paginaActual() === 1;
  }

  esUltimaPagina() {
    return this.paginaActual() === this.totalPaginas();
  }

  onAdd() {
    const newSalon: Partial<SalonModel> = {
      nombre: '',
      capacidad: 50,
      precio: 0,
      ubicacion: '',
      disponible: true
    };
    
    this.itemSelect.set(newSalon as SalonModel);
    this.formVisible = true;
    this.dialogVisible = false;
    this.modal.set(true);
  }

  onClose() {
    this.modal.set(false);
    this.formVisible = false;
    this.dialogVisible = false;
    this.itemSelect.set(null);
  }

  onEliminar(id: string) {
    this.formVisible = false;
    this.dialogVisible = true;
    this.modal.set(true);
    this.idSelect = id;
  }

  confirmacion(event: any) {
    const confirm = !!event;
    if (confirm) {
      this.dbFire.delete(PATHFireBase.Salones, this.idSelect);
    }
    this.onClose();
  }

  onEditar(salon: SalonModel) {
    const salonToEdit = { ...salon }; // Crear una copia para evitar problemas de referencia
    this.itemSelect.set(salonToEdit);
    this.formVisible = true;
    this.dialogVisible = false;
    this.modal.set(true);
  }
}
