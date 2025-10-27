import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register-cliente.component.html',
  styleUrls: ['./register-cliente.component.css']
})
export class RegisterClienteComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  model = { email: '', password: '' };
  loading = false;

  async submit() {
    this.loading = true;
    try {
      const u = await this.auth.registerClient(this.model.email, this.model.password);
      if (u) this.router.navigateByUrl('/login-cliente');
    } finally {
      this.loading = false;
    }
  }
}
