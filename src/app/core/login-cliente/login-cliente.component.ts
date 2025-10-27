import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// RouterLink removed: navigation handled via router.navigate in component methods
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-cliente.component.html',
  styleUrl: './login-cliente.component.css'
})
export class LoginClienteComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  modoRegistro = true;
  model: any = { email: '', password: '' };

  async submit() {
    const u = await this.auth.login(this.model.email, this.model.password);
    if (u && u.role === 'client') this.router.navigateByUrl('/');
    else alert('Credenciales inválidas o no es cliente');
  }

  goRegister() {
    this.router.navigateByUrl('/register-cliente');
  }
}

