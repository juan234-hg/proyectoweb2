import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-boletos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './boletos.component.html',
  styleUrls: ['./boletos.component.css']
})
export class BoletosComponent implements OnInit {
  private db = inject(FirebaseService);
  private auth = inject(AuthService);

  salones: any[] = [];
  cargando = true;
  error = '';

  ngOnInit() {
    this.initSalones();
  
    this.refreshIntervalId = setInterval(() => this.syncSalonesResource(), 1000);
  }


  async initSalones() {
    try {
      const data = await this.db.getAll(PATHFireBase.Salones);
      if (!data || Object.keys(data).length === 0) {
      
        const salonPrueba = {
          nombre: 'Salón Principal',
          capacidad: 100,
          precio: 1000,
          ubicacion: 'Centro',
          disponible: true
        };
        await this.db.add(PATHFireBase.Salones, 'salon1', salonPrueba);
        console.log('Salón de prueba creado');
      }
      await this.cargarSalones();
    } catch (err) {
      console.error('Error en initSalones:', err);
      this.error = 'Error inicializando salones';
    }
  }

  currentUser = this.auth.currentUser;

  salonesResource = this.db.createResource(PATHFireBase.Salones);
  publicidadResource = this.db.createResource(PATHFireBase.Publicidad);
  boletosResource = this.db.createResource(PATHFireBase.Boletos);

  nuevo = {
    salonId: '',
    salonNombre: '',
    publicidadId: '',
    precio: 0,
    fecha: ''
  } as any;

  qrUrl = '';

  constructor() {
    this.cargarSalones();
  }

  private refreshIntervalId: any;

  syncSalonesResource() {
    try {
      const data = this.salonesResource.value()?.data ?? [];
      if (Array.isArray(data)) {
        // si data viene ya como array de objetos con id, úsalo tal cual
        this.salones = data;
      } else if (data && typeof data === 'object') {
        this.salones = Object.entries(data).map(([id, salon]: [string, any]) => ({ id, ...salon }));
      }
    } catch (err) {
      // ignore transient errors
    }
  }

  ngOnDestroy(): void {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
      this.refreshIntervalId = null;
    }
  }

  async cargarSalones() {
    try {
      this.cargando = true;
      this.error = '';
      const data = await this.db.getAll(PATHFireBase.Salones);
      if (typeof data === 'object' && data !== null) {
        // convertir objeto de Firebase a array con ids
        this.salones = Object.entries(data).map(([id, salon]: [string, any]) => ({
          id,
          ...salon
        }));
        console.log('Salones cargados:', this.salones);
      } else {
        this.salones = [];
        console.log('No hay salones registrados');
      }
    } catch (err: any) {
      this.error = 'Error cargando salones: ' + (err?.message || err);
      console.error('Error cargando salones:', err);
    } finally {
      this.cargando = false;
    }
  }

  seleccionarSalon(id: string) {
    this.nuevo.salonId = id;
    this.nuevo.publicidadId = '';
  }

  onSalonChange(value: any) {
    // normalize empty selection to empty string
    this.nuevo.salonId = value ?? '';
    // clear selected publicidad when salon changes
    this.nuevo.publicidadId = '';
    try {
      console.log('Salon seleccionado:', value);
    } catch (e) {
      // swallow console errors in environments without console
    }
  }

  onFiltroSalonChange(value: string) {
    // handler removed - no-op to avoid template errors during transition
    // previously used to log filtered salons; now we let the input bind directly to nuevo.salonNombre
  }

  anunciosParaSalon(salonId: string) {
    const data = this.publicidadResource.value()?.data ?? [];
    return data.filter((a: any) => a.salonId === salonId);
  }

  anunciosParaSalonIdentificador(ident: string) {
    const data = this.publicidadResource.value()?.data ?? [];
    if (!ident) return [];
    // si ident coincide con id de anuncio
    const byId = data.filter((a: any) => a.salonId === ident);
    if (byId.length) return byId;
    // si ident es nombre de salón, buscar salon y filtrar por su id
    const salon = this.salones.find(s => s.nombre === ident || s.id === ident);
    if (!salon) return [];
    return data.filter((a: any) => a.salonId === salon.id);
  }

  async guardarBoleto() {
    if (!this.nuevo.salonNombre || !this.nuevo.precio) return alert('Ingrese nombre del salón y precio');
    const id = Date.now().toString();
    // intentar resolver salon por nombre
    const salonEncontrado = this.salones.find(s => s.nombre === this.nuevo.salonNombre || s.id === this.nuevo.salonId);
    const salonId = salonEncontrado ? salonEncontrado.id : null;
    const payload: any = {
      salonId: salonId,
      salonNombre: this.nuevo.salonNombre,
      publicidadId: this.nuevo.publicidadId || null,
      precio: Number(this.nuevo.precio),
      fecha: this.nuevo.fecha || new Date().toISOString()
    };
    try {
      await this.db.add(PATHFireBase.Boletos, id, payload);
      // generar QR para la compra (ruta interna)
      const link = `app://comprar?boletoId=${id}&salonId=${payload.salonId}`;
      this.qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=${encodeURIComponent(link)}`;
      // reset form
      this.nuevo = { salonId: '', salonNombre: '', publicidadId: '', precio: 0, fecha: '' };
      alert('Boleto creado y QR generado.');
    } catch (err: any) {
      console.error('Error creando boleto', err);
      alert('Error al crear boleto: ' + (err?.message || err));
    }
  }

  async simularVenta(boleto: any) {
    const id = 'v' + Date.now().toString();
    const payload = {
      boletoId: boleto.id,
      salonId: boleto.salonId,
      precio: boleto.precio,
      fechaVenta: new Date().toISOString()
    };
    await this.db.add(PATHFireBase.Ventas, id, payload);
    alert('Venta simulada y guardada.');
  }

  async comprarBoleto(boleto: any) {
    const user = this.currentUser();
    if (!user) return alert('Debe iniciar sesión para comprar');
    const id = 'v' + Date.now().toString();
    const payload = {
      boletoId: boleto.id,
      salonId: boleto.salonId,
      precio: boleto.precio,
      fechaVenta: new Date().toISOString(),
      compradorId: user.id || null
    };
    await this.db.add(PATHFireBase.Ventas, id, payload);
    alert('Compra registrada. Gracias');
  }
}

