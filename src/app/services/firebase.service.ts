import { Injectable, inject } from '@angular/core';
import { Database, get, onValue, ref, remove, set, update } from '@angular/fire/database';
import { Observable } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';

export enum PATHFireBase {
  Usuarios = 'users',
  Salones = 'salones',
  Clientes = 'clientes',
  Agentes = 'agentes',
  Mesas = 'mesas',
  Sillas = 'sillas',
  Manteleria = 'manteleria',
  Publicidad = 'publicidad',
  Boletos = 'boletos',
  Ventas = 'ventas',
  Devoluciones = 'devoluciones'
}


@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private db = inject(Database);

  async getAll(path: PATHFireBase) {
    const dbref = ref(this.db, path);
    try {
      const snapshot = await get(dbref);
      return snapshot.exists() ? snapshot.val() : null;
    } catch (err) {
      console.error('FirebaseService.getAll error', err, path);
      throw err;
    }
  }

  createResource(path: PATHFireBase) {
    return rxResource({
      stream: () =>
        new Observable<{ data: any[]; error: string }>(observer => {
          const dbref = ref(this.db, path);
          const unsubscribe = onValue(
            dbref,
            snapshot => {
              try {
                if (snapshot.exists()) {
                  const data = snapshot.val();
                  // data can be an object map or an array
                  let array: any[] = [];
                  if (Array.isArray(data)) {
                    array = data.map((item: any, idx: number) => ({ id: String(idx), ...item }));
                  } else if (data && typeof data === 'object') {
                    array = Object.keys(data).map(key => ({ id: key, ...(data as any)[key] }));
                  }
                  observer.next({ data: array, error: '' });
                } else {
                  observer.next({ data: [], error: '' });
                }
              } catch (err) {
                observer.error(err);
              }
            },
            error => observer.error(error)
          );
          return () => unsubscribe();
        })
    });
  }

  async add(path: PATHFireBase, id: string, data: any) {
    const dbref = ref(this.db, `${path}/${id}`);
    return set(dbref, data);
  }

  async edit(path: PATHFireBase, id: string, data: any) {
    const dbref = ref(this.db, `${path}/${id}`);
    return update(dbref, data);
  }

  async delete(path: PATHFireBase, id: string) {
    const dbref = ref(this.db, `${path}/${id}`);
    return remove(dbref);
  }
}
