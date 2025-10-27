import { Component, computed, inject } from '@angular/core';
import { RouterLink } from "@angular/router";
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-aside',
  imports: [RouterLink, CommonModule],
  templateUrl: './aside.component.html',
  styleUrl: './aside.component.css'
})
export class AsideComponent {
  private auth = inject(AuthService);

  menuAll = [
    { nombre: 'Agentes', url: '/agentes' },
    { nombre: 'Usuarios', url: '/crud' },
    { nombre: 'Salones', url: '/salones' },
    { nombre: 'Manteleria', url: '/manteleria' },
    { nombre: 'Muebles', url: '/muebles' },
    { nombre: 'Publicidad', url: '/publicidad' },
    { nombre: 'Boletos', url: '/boletos' },
    { nombre: 'Asistencia', url: '/asistencia' },
    { nombre: 'Devoluciones', url: '/devoluciones' }
  ];

  menu = computed(() => {
    const user = this.auth.currentUser();
    if (!user) {
      // usuario no autenticado: mostramos solo lo público (no incluimos links de login en el menú)
      return [
        { nombre: 'Publicidad', url: '/publicidad' },
        { nombre: 'Boletos', url: '/boletos' }
      ];
    }
    if (user.role === 'client') {
      return [
        { nombre: 'Publicidad', url: '/publicidad' },
        { nombre: 'Boletos', url: '/boletos' },
        { nombre: 'Cerrar sesión', url: '/logout' }
      ];
    }
    // admin
    return [
      ...this.menuAll,
      { nombre: 'Cerrar sesión', url: '/logout' }
    ];
  });
}

