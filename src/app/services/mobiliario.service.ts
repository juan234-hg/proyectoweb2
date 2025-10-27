import { Injectable, inject } from '@angular/core';
import { FirebaseService, PATHFireBase } from './firebase.service';
import { MobiliarioModel } from '../models/mobiliario.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MobiliarioService {
  private firebaseService = inject(FirebaseService);

  getAllMesas(): Promise<MobiliarioModel[]> {
    return this.firebaseService.getAll(PATHFireBase.Mesas);
  }

  getAllSillas(): Promise<MobiliarioModel[]> {
    return this.firebaseService.getAll(PATHFireBase.Sillas);
  }

  createMesasResource() {
    return this.firebaseService.createResource(PATHFireBase.Mesas);
  }

  createSillasResource() {
    return this.firebaseService.createResource(PATHFireBase.Sillas);
  }

  addMesa(id: string, mesa: MobiliarioModel) {
    return this.firebaseService.add(PATHFireBase.Mesas, id, { ...mesa, tipo: 'mesa' });
  }

  addSilla(id: string, silla: MobiliarioModel) {
    return this.firebaseService.add(PATHFireBase.Sillas, id, { ...silla, tipo: 'silla' });
  }

  editMesa(id: string, mesa: Partial<MobiliarioModel>) {
    return this.firebaseService.edit(PATHFireBase.Mesas, id, mesa);
  }

  editSilla(id: string, silla: Partial<MobiliarioModel>) {
    return this.firebaseService.edit(PATHFireBase.Sillas, id, silla);
  }

  deleteMesa(id: string) {
    return this.firebaseService.delete(PATHFireBase.Mesas, id);
  }

  deleteSilla(id: string) {
    return this.firebaseService.delete(PATHFireBase.Sillas, id);
  }

  generateMesaId(): string {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `MS-${timestamp}-${random}`;
  }

  generateSillaId(): string {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `SL-${timestamp}-${random}`;
  }
}