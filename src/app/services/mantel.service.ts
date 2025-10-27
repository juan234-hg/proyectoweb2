import { Injectable, inject } from '@angular/core';
import { Database, get, onValue, ref, remove, set, update } from '@angular/fire/database';
import { Observable } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';
import { MantelModel } from '../models/mantel.model';

@Injectable({
  providedIn: 'root'
})
export class MantelService {
  private db = inject(Database);
  private path = 'manteleria';

  async getAllManteles(): Promise<MantelModel[]> {
    const dbref = ref(this.db, this.path);
    const snapshot = await get(dbref);
    return snapshot.exists() ? snapshot.val() : [];
  }

  createManteleresResource() {
    return rxResource({
      stream: () => {
        return new Observable<{ data: MantelModel[]; error: string }>(observer => {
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

  async addMantel(id: string, mantel: MantelModel) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return set(dbref, mantel);
  }

  async editMantel(id: string, mantel: Partial<MantelModel>) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return update(dbref, mantel);
  }

  async deleteMantel(id: string) {
    const dbref = ref(this.db, `${this.path}/${id}`);
    return remove(dbref);
  }

  generateMantelId(): string {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `MT-${timestamp}-${random}`;
  }
}