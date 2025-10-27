import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';

@Component({
  selector: 'app-devolucion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './devolucion.component.html',
  styleUrls: ['./devolucion.component.css']
})
export class DevolucionComponent {
  private db = inject(FirebaseService);

  salonesResource = this.db.createResource(PATHFireBase.Salones);
  mesasResource = this.db.createResource(PATHFireBase.Mesas);
  sillasResource = this.db.createResource(PATHFireBase.Sillas);

  selectedSalon = '';
  faltaMesas = 0;
  faltaSillas = 0;
  precioMesa = 0;
  precioSilla = 0;

  disponibleMesas() {
    const data = this.mesasResource.value()?.data ?? [];
    try {
      // debug: log data shape
      // console.log('mesasResource data', data);
      return data.reduce((acc: number, cur: any) => acc + (Number(cur.cantidad) || 0), 0);
    } catch (err) {
      console.error('Error calculando mesas disponibles', err, data);
      return 0;
    }
  }

  disponibleSillas() {
    const data = this.sillasResource.value()?.data ?? [];
    try {
      // console.log('sillasResource data', data);
      return data.reduce((acc: number, cur: any) => acc + (Number(cur.cantidad) || 0), 0);
    } catch (err) {
      console.error('Error calculando sillas disponibles', err, data);
      return 0;
    }
  }

  async registrarDevolucion() {
    if (!this.selectedSalon) return alert('Ingrese el nombre del salón');
    const items = [] as any[];
    if (this.faltaMesas > 0) items.push({ tipo: 'mesa', cantidad: this.faltaMesas, precio: this.precioMesa });
    if (this.faltaSillas > 0) items.push({ tipo: 'silla', cantidad: this.faltaSillas, precio: this.precioSilla });
    if (!items.length) return alert('No hay items para registrar');

    // simple availability check
    if (this.faltaMesas > this.disponibleMesas()) return alert('Faltan más mesas de las disponibles en inventario');
    if (this.faltaSillas > this.disponibleSillas()) return alert('Faltan más sillas de las disponibles en inventario');

    const id = 'd' + Date.now().toString();
    const payload = {
      salonNombre: this.selectedSalon,
      fecha: new Date().toISOString(),
      items
    };
    try {
      console.log('Registrar devolución payload', payload);
      await this.db.add(PATHFireBase.Devoluciones, id, payload);
      alert('Devolución registrada');
    } catch (err: any) {
      console.error('Error registrando devolución', err);
      alert('Error registrando devolución: ' + (err?.message || err));
      return;
    }
    // reset
    this.selectedSalon = '';
    this.faltaMesas = 0;
    this.faltaSillas = 0;
    this.precioMesa = 0;
    this.precioSilla = 0;
  }
}

