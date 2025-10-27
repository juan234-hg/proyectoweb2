import { Injectable, inject, signal } from '@angular/core';
import { FirebaseService, PATHFireBase } from './firebase.service';

export interface AppUser {
  id: string;
  fullName?: string;
  email: string;
  role: 'admin' | 'client';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private db = inject(FirebaseService);

  currentUser = signal<AppUser | null>(this.readFromStorage());

  private readFromStorage(): AppUser | null {
    try {
      const raw = localStorage.getItem('app_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private saveToStorage(user: AppUser | null) {
    if (user) localStorage.setItem('app_user', JSON.stringify(user));
    else localStorage.removeItem('app_user');
    this.currentUser.set(user);
  }

  async registerAdmin(fullName: string, email: string, password: string) {
    // store in Realtime DB under users with role admin
    const id = Date.now().toString();
    const payload = { fullName, email, password, role: 'admin' };
    await this.db.add(PATHFireBase.Usuarios, id, payload);
    const user: AppUser = { id, fullName, email, role: 'admin' };
    this.saveToStorage(user);
    return user;
  }

  async registerClient(email: string, password: string) {
    const id = Date.now().toString();
    const payload = { email, password, role: 'client' };
    await this.db.add(PATHFireBase.Usuarios, id, payload);
    const user: AppUser = { id, email, role: 'client' };
    this.saveToStorage(user);
    return user;
  }

  async login(email: string, password: string) {
    // simple lookup in users
    const all = await this.db.getAll(PATHFireBase.Usuarios) as any;
    // all may be object map; get entries
    const list = Array.isArray(all) ? all : Object.keys(all || {}).map(k => ({ id: k, ...all[k] }));
    const match = list.find((u: any) => u.email === email && u.password === password);
    if (!match) return null;
    const user: AppUser = { id: match.id, fullName: match.fullName, email: match.email, role: match.role };
    this.saveToStorage(user);
    return user;
  }

  logout() {
    this.saveToStorage(null);
  }
}
