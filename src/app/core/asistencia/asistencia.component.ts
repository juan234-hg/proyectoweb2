import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';

@Component({
  selector: 'app-asistencia',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asistencia.component.html',
  styleUrls: ['./asistencia.component.css']
})
export class AsistenciaComponent {
  private db = inject(FirebaseService);

  salonesResource = this.db.createResource(PATHFireBase.Salones);
  ventasResource = this.db.createResource(PATHFireBase.Ventas);

  filtroSalon = '';
  filtroFecha = '';

  ventasFiltradas() {
    const ventas = this.ventasResource.value()?.data ?? [];
    return ventas.filter((v: any) => {
      const okSalon = this.filtroSalon ? v.salonId === this.filtroSalon : true;
      const okFecha = this.filtroFecha ? v.fechaVenta?.slice(0,10) === this.filtroFecha : true;
      return okSalon && okFecha;
    });
  }

  totalVentas() {
    const v = this.ventasFiltradas();
    return v.length;
  }

  totalRecaudado() {
    const v = this.ventasFiltradas();
    return v.reduce((acc: number, cur: any) => acc + (Number(cur.precio) || 0), 0);
  }
}
