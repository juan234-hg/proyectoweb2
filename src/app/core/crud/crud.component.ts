import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { UsuarioModel } from '../../models/usuario.model';
import { FormCrudComponent } from './form-crud/form-crud.component';
import { DialogComponent } from '../../shared/dialog/dialog.component';

@Component({
  selector: 'app-crud',
  standalone: true,
  imports: [FormCrudComponent, DialogComponent],
  templateUrl: './crud.component.html',
  styleUrls: ['./crud.component.css']
})
export class CrudComponent {
  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Usuarios;

  error = signal<string | undefined>('');
  usuariosResource = this.fireDb.createResource(this.path);

  terminoTemporal = signal('');
  terminoBusqueda = signal('');

  indiceInicial = signal(0);
  elementosPorPagina = signal(6);

  modal = signal<boolean>(false);
  idSelect = '';
  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<any>(null);
  usuariosFiltrados = computed(() => {
    const todos = this.usuariosResource.value()?.data ?? [];
    const filtro = this.terminoBusqueda().toLowerCase();

    const filtrados = filtro
      ? todos.filter((u: UsuarioModel) =>
          u.name?.toLowerCase().includes(filtro) || u.email?.toLowerCase().includes(filtro)
        )
      : todos;

    const inicio = this.indiceInicial();
    const fin = inicio + this.elementosPorPagina();
    return filtrados.slice(inicio, fin);
  });

  totalFiltrados = computed(() => {
    const todos = this.usuariosResource.value()?.data ?? [];
    const filtro = this.terminoBusqueda().toLowerCase();

    return filtro
      ? todos.filter((u: UsuarioModel) =>
          u.name?.toLowerCase().includes(filtro) || u.email?.toLowerCase().includes(filtro)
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
    const lista = [];
    for (let i = inicio; i <= fin; i++) {
      lista.push(i);
    }
    return lista;
  });

  constructor() {
    effect(() => {
      this.error.set(this.usuariosResource.value()?.error);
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
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(null);
    this.modal.set(true);
  }
  onClose() {
    this.modal.set(false);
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
      this.fireDb.delete(this.path, this.idSelect);
    }
    this.onClose();
  }
  onEditar(user: UsuarioModel) {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(user);
    this.modal.set(true);
  }
}
