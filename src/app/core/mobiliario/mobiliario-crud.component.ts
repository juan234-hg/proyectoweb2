import { Component, inject, signal, computed } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { MobiliarioModel } from '../../models/mobiliario.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormMobiliarioComponent } from './form-mobiliario/form-mobiliario.component';
import { DialogComponent } from '../../shared/dialog/dialog.component';

@Component({
  selector: 'app-mobiliario-crud',
  standalone: true,
  imports: [FormMobiliarioComponent, DialogComponent, FormsModule, CommonModule],
  templateUrl: './mobiliario-crud.component.html',
  styleUrls: ['./mobiliario-crud.component.css']
})
export class MobiliarioCrudComponent {
  private dbFire = inject(FirebaseService);
  path = signal<string>('mesas');

  error = signal<string | undefined>('');
  mesasResource = this.dbFire.createResource(PATHFireBase.Mesas);
  sillasResource = this.dbFire.createResource(PATHFireBase.Sillas);
  devolucionesResource = this.dbFire.createResource(PATHFireBase.Devoluciones);

  devolucionesTotales = computed(() => {
    const devols = this.devolucionesResource.value()?.data ?? [];
    let mesas = 0;
    let sillas = 0;
    for (const d of devols) {
      if (!d || !d.items) continue;
      for (const it of d.items) {
        if (it.tipo === 'mesa') mesas += Number(it.cantidad) || 0;
        if (it.tipo === 'silla') sillas += Number(it.cantidad) || 0;
      }
    }
    return { mesas, sillas };
  });

  terminoTemporal = signal('');
  terminoBusqueda = signal('');
  tipoSeleccionado = signal<'mesa' | 'silla' | ''>('');

  indiceInicial = signal(0);
  elementosPorPagina = signal(6);

  modal = signal(false);
  idSelect = '';
  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<MobiliarioModel | null>(null);

  mobiliarioFiltrado = computed(() => {
    let todos: MobiliarioModel[] = [];

    if (!this.tipoSeleccionado() || this.tipoSeleccionado() === 'mesa') {
      todos.push(...(this.mesasResource.value()?.data ?? []));
    }
    if (!this.tipoSeleccionado() || this.tipoSeleccionado() === 'silla') {
      todos.push(...(this.sillasResource.value()?.data ?? []));
    }

    const filtro = this.terminoBusqueda().toLowerCase();

    const filtrados = filtro
      ? todos.filter(m =>
          m.codigo?.toLowerCase().includes(filtro) ||
          m.color?.toLowerCase().includes(filtro) ||
          m.material?.toLowerCase().includes(filtro)
        )
      : todos;

    const inicio = this.indiceInicial();
    const fin = inicio + this.elementosPorPagina();
    return filtrados.slice(inicio, fin);
  });

  totalFiltrados = computed(() => {
    let todos: MobiliarioModel[] = [];

    if (!this.tipoSeleccionado() || this.tipoSeleccionado() === 'mesa') {
      todos.push(...(this.mesasResource.value()?.data ?? []));
    }
    if (!this.tipoSeleccionado() || this.tipoSeleccionado() === 'silla') {
      todos.push(...(this.sillasResource.value()?.data ?? []));
    }

    const filtro = this.terminoBusqueda().toLowerCase();

    return filtro
      ? todos.filter(m =>
          m.codigo?.toLowerCase().includes(filtro) ||
          m.color?.toLowerCase().includes(filtro) ||
          m.material?.toLowerCase().includes(filtro)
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

  buscar() {
    this.terminoBusqueda.set(this.terminoTemporal());
    this.indiceInicial.set(0);
  }

  irAPagina(pagina: number) {
    const total = this.totalPaginas();
    if (pagina < 1 || pagina > total) return;
    this.indiceInicial.set((pagina - 1) * this.elementosPorPagina());
  }

  esPrimeraPagina() {
    return this.paginaActual() === 1;
  }

  esUltimaPagina() {
    return this.paginaActual() === this.totalPaginas();
  }

  onAdd() {
    const tipo = this.tipoSeleccionado() || 'mesa';
    const newItem: Partial<MobiliarioModel> = {
      tipo,
      estado: 'disponible',
      cantidad: 1,
      capacidad: tipo === 'mesa' ? 4 : undefined
    };
    
    this.path.set(tipo === 'silla' ? 'sillas' : 'mesas');
    this.itemSelect.set(newItem as MobiliarioModel);
    this.formVisible = true;
    this.dialogVisible = false;
    this.modal.set(true);
  }

  onEditar(item: MobiliarioModel) {
    const itemToEdit = { ...item }; // Create a copy to avoid reference issues
    this.path.set(itemToEdit.tipo === 'mesa' ? 'mesas' : 'sillas');
    this.itemSelect.set(itemToEdit);
    this.formVisible = true;
    this.dialogVisible = false;
    this.modal.set(true);
  }

  onEliminar(id: string) {
    this.formVisible = false;
    this.dialogVisible = true;
    this.modal.set(true);
    this.idSelect = id;
  }

  confirmacion(confirm: boolean) {
    if (confirm) {
      const itemToDelete = this.mobiliarioFiltrado().find(item => item.id === this.idSelect);
      if (itemToDelete) {
        const path = itemToDelete.tipo === 'mesa' ? PATHFireBase.Mesas : PATHFireBase.Sillas;
        this.dbFire.delete(path, this.idSelect);
      }
    }
    this.modal.set(false);
  }

  onClose() {
    this.modal.set(false);
    this.formVisible = false;
    this.dialogVisible = false;
    this.itemSelect.set(null);
  }
}
