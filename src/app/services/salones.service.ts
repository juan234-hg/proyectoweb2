import { Injectable, inject } from '@angular/core';
import { Database, get, onValue, ref, remove, set, update } from '@angular/fire/database';
import { Observable } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';
import { SalonModel } from '../models/salon.model';

@Injectable({
  providedIn: 'root'
})
export class SalonesService {
  private db = inject(Database);
  private path = 'salones';

  async getAll(): Promise<SalonModel[]> {
    const dbref = ref(this.db, this.path);
    const snapshot = await get(dbref);
    return snapshot.exists() ? snapshot.val() : [];
  }

  createResource() {
    return rxResource({
      stream: () => {
        return new Observable<{ data: SalonModel[]; error: string }>(observer => {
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

  async add(id: string, salon: SalonModel) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return set(dbref, salon);
  }

  async edit(id: string, salon: Partial<SalonModel>) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return update(dbref, salon);
  }

  async delete(id: string) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return remove(dbref);
  }

  generateId(): string {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `SL-${timestamp}-${random}`;
  }
}