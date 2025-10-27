import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { AgenteModel } from '../../models/agente.model';
import { FormAgenteComponent } from './form-agente/form-agente.component';
import { DialogComponent } from '../../shared/dialog/dialog.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-agentes-crud',
  standalone: true,
  imports: [FormAgenteComponent, DialogComponent, FormsModule, CommonModule],
  templateUrl: './agentes-crud.component.html',
  styleUrls: ['./agentes-crud.component.css']
})
export class AgentesCrudComponent {
  private dbFire = inject(FirebaseService);
  path = PATHFireBase.Usuarios;

  error = signal<string | undefined>('');
  agentesResource = this.dbFire.createResource(PATHFireBase.Agentes);

  terminoTemporal = signal('');
  terminoBusqueda = signal('');

  indiceInicial = signal(0);
  elementosPorPagina = signal(6);

  modal = signal(false);
  idSelect = '';
  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<AgenteModel | null>(null);

  agentesFiltrados = computed(() => {
    const todos = this.agentesResource.value()?.data ?? [];
    const filtro = this.terminoBusqueda().toLowerCase();

    const filtrados = filtro
      ? todos.filter(a =>
          a.nombre?.toLowerCase().includes(filtro) ||
          a.apellido?.toLowerCase().includes(filtro) ||
          a.email?.toLowerCase().includes(filtro)
        )
      : todos;

    const inicio = this.indiceInicial();
    const fin = inicio + this.elementosPorPagina();
    return filtrados.slice(inicio, fin);
  });

  totalFiltrados = computed(() => {
    const todos = this.agentesResource.value()?.data ?? [];
    const filtro = this.terminoBusqueda().toLowerCase();

    return filtro
      ? todos.filter(a =>
          a.nombre?.toLowerCase().includes(filtro) ||
          a.apellido?.toLowerCase().includes(filtro) ||
          a.email?.toLowerCase().includes(filtro)
        ).length
      : todos.length;
  });

  paginaActual = computed(() =>
    Math.floor(this.indiceInicial() / this.elementosPorPagina()) + 1
  );

  totalPaginas = computed(() =>
    Math.ceil(this.totalFiltrados() / this.elementosPorPagina())
  );

  paginas = computed(() => {
    const total = this.totalPaginas();
    const actual = this.paginaActual();
    const inicio = Math.max(actual - 2, 1);
    const fin = Math.min(inicio + 4, total);
    return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i);
  });

  constructor() {
    effect(() => {
      this.error.set(this.agentesResource.value()?.error);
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
    if (pagina < 1 || pagina > this.totalPaginas()) return;
    this.indiceInicial.set((pagina - 1) * this.elementosPorPagina());
  }

  esPrimeraPagina() {
    return this.paginaActual() === 1;
  }

  esUltimaPagina() {
    return this.paginaActual() === this.totalPaginas();
  }

  onAdd() {
    const newAgente: Partial<AgenteModel> = {
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      rol: 'vendedor',
      activo: true
    };
    
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(newAgente as AgenteModel);
    this.modal.set(true);
  }

  onClose() {
    this.modal.set(false);
  }

  onEliminar(id: string) {
    if (!id) return;
    this.formVisible = false;
    this.dialogVisible = true;
    this.modal.set(true);
    this.idSelect = id;
  }

  confirmacion(confirm: boolean) {
    if (confirm) {
      this.dbFire.delete(PATHFireBase.Agentes, this.idSelect);
    }
    this.onClose();
  }

  onEditar(agente: AgenteModel) {
    const agenteToEdit = { ...agente }; // Crear una copia para evitar problemas de referencia
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(agenteToEdit);
    this.modal.set(true);
  }
}
