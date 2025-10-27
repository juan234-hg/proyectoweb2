import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-publicidad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './publicidad.component.html',
  styleUrl: './publicidad.component.css'
})
export class PublicidadComponent {
  private db = inject(FirebaseService);
  private auth = inject(AuthService);

  salonesResource = this.db.createResource(PATHFireBase.Salones);
  publicidadResource = this.db.createResource(PATHFireBase.Publicidad);

  selectedSalon: any = null;
  nuevo = {
    titulo: '',
    descripcion: '',
    imagen: '',
    fecha: ''
  };

  currentUser = this.auth.currentUser;

  seleccionarSalon(salon: any) {
    this.selectedSalon = salon;
    this.nuevo = { titulo: '', descripcion: '', imagen: '', fecha: '' };
  }

  async guardarPublicidad() {
  
  const user = this.currentUser();
    if (!user || user.role !== 'admin') {
      alert('Solo administradores pueden añadir publicidad');
      return;
    }
    if (!this.selectedSalon) return;
    const id = Date.now().toString();
    const payload = {
      salonId: this.selectedSalon.id,
      titulo: this.nuevo.titulo,
      descripcion: this.nuevo.descripcion,
      imagen: this.nuevo.imagen || null,
      fecha: this.nuevo.fecha || new Date().toISOString()
    };
    await this.db.add(PATHFireBase.Publicidad, id, payload);
  
    this.nuevo = { titulo: '', descripcion: '', imagen: '', fecha: '' };
    this.selectedSalon = null;
  }

  anunciosParaSalon(salonId: string) {
    const data = this.publicidadResource.value()?.data ?? [];
    return data.filter((a: any) => a.salonId === salonId);
  }
}
