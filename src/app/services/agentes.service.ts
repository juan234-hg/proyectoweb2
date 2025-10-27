import { Injectable, inject } from '@angular/core';
import { Database, get, onValue, ref, remove, set, update } from '@angular/fire/database';
import { Observable } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';
import { AgenteModel } from '../models/agente.model';

@Injectable({
  providedIn: 'root'
})
export class AgentesService {
  private db = inject(Database);
  private path = 'agentes';

  async getAll(): Promise<AgenteModel[]> {
    const dbref = ref(this.db, this.path);
    const snapshot = await get(dbref);
    return snapshot.exists() ? snapshot.val() : [];
  }

  createResource() {
    return rxResource({
      stream: () => {
        return new Observable<{ data: AgenteModel[]; error: string }>(observer => {
          const dbref = ref(this.db, this.path);
          const unsubscribe = onValue(
            dbref,
            snapshot => {
              if (snapshot.exists()) {
                const data = snapshot.val();
                const array = Object.keys(data).map(key => ({
                  id: key,
                  ...data[key]
                }));
                observer.next({ data: array, error: '' });
              } else {
                observer.next({ data: [], error: '' });
              }
            },
            error => observer.error(error)
          );
          return () => unsubscribe();
        });
      }
    });
  }

  async add(id: string, agente: AgenteModel) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return set(dbref, agente);
  }

  async edit(id: string, agente: Partial<AgenteModel>) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return update(dbref, agente);
  }

  async delete(id: string) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return remove(dbref);
  }

  generateId(): string {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `AG-${timestamp}-${random}`;
  }
}