import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register-admin.component.html',
  styleUrls: ['./register-admin.component.css']
})
export class RegisterAdminComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  model = { fullName: '', email: '', password: '' };

  loading = false;

  async submit() {
    this.loading = true;
    try {
      const u = await this.auth.registerAdmin(this.model.fullName, this.model.email, this.model.password);
      if (u) this.router.navigateByUrl('/login-admin');
    } finally {
      this.loading = false;
    }
  }
}
