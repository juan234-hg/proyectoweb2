import { Injectable, inject } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private auth = inject(AuthService);
  private router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const user = this.auth.currentUser();
    if (!user) {
      // not logged in -> redirect to login
      this.router.navigate(['/login-cliente']);
      return false;
    }
    const requiredRole = route.data?.['role'] as string | undefined;
    if (requiredRole && user.role !== requiredRole) {
      // unauthorized
      alert('No tienes permisos para acceder a esta sección.');
      this.router.navigateByUrl('/');
      return false;
    }
    return true;
  }
}
