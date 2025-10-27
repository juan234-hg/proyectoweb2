import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-logout',
  template: ``,
})
export class LogoutComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  constructor() {
      const userRole = this.auth.currentUser()?.role;
      this.auth.logout();
      if (userRole === 'admin') {
        this.router.navigateByUrl('/login-admin');
      } else {
        this.router.navigateByUrl('/login-cliente');
      }
  }
}
