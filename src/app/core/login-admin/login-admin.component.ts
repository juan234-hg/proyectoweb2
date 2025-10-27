import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-admin.component.html',
  styleUrl: './login-admin.component.css'
})
export class LoginAdminComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  modoRegistro = true;
  model: any = { email: '', password: '' };

  async submit() {
    const u = await this.auth.login(this.model.email, this.model.password);
    if (u && u.role === 'admin') this.router.navigateByUrl('/');
    else alert('Credenciales inválidas o no es admin');
  }

  goRegister() {
    this.router.navigateByUrl('/register-admin');
  }
}

