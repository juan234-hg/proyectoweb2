import { Routes } from '@angular/router';
import { CrudComponent } from './core/crud/crud.component';
import { AgentesCrudComponent } from './core/agentes/agentes-crud.component';
import { SalonesCrudComponent } from './core/salones/salones-crud.component';
import { MobiliarioCrudComponent } from './core/mobiliario/mobiliario-crud.component';
import { ManteleriaCrudComponent } from './core/manteleria/manteleria-crud.component';
import { PublicidadComponent } from './core/publicidad/publicidad.component';
import { BoletosComponent } from './core/boletos/boletos.component';
import { AsistenciaComponent } from './core/asistencia/asistencia.component';
import { DevolucionComponent } from './core/devolucion/devolucion.component';
import { LoginAdminComponent } from './core/login-admin/login-admin.component';
import { LoginClienteComponent } from './core/login-cliente/login-cliente.component';
import { AuthGuard } from './services/auth.guard';
import { LogoutComponent } from './core/logout/logout.component';
import { RegisterAdminComponent } from './core/register-admin/register-admin.component';
import { RegisterClienteComponent } from './core/register-cliente/register-cliente.component';

export const routes: Routes = [
  {
    component: CrudComponent,
    path: ''
  },
  {
    component: CrudComponent,
    path: 'crud',
    canActivate: [AuthGuard],
    data: { role: 'admin' }
  },
  {
    component: AgentesCrudComponent,
    path: 'agentes'
  },
  {
    component: SalonesCrudComponent,
    path: 'salones'
  },
  {
    component: MobiliarioCrudComponent,
    path: 'muebles'
  },
  {
    component: ManteleriaCrudComponent,
    path: 'manteleria'
  }
  ,
  {
    component: PublicidadComponent,
    path: 'publicidad'
  },
  {
    component: BoletosComponent,
    path: 'boletos'
  },
  {
    component: AsistenciaComponent,
    path: 'asistencia'
  },
  {
    component: DevolucionComponent,
    path: 'devoluciones'
  },
  {
    component: LoginAdminComponent,
    path: 'login-admin'
  },
  {
    component: LoginClienteComponent,
    path: 'login-cliente'
  },
  {
    // alias "login" que muestra el login de cliente por defecto (puedes cambiar a un login general si lo deseas)
    component: LoginClienteComponent,
    path: 'login'
  },
  {
    component: LogoutComponent,
    path: 'logout'
  }
  ,
  {
    component: RegisterAdminComponent,
    path: 'register-admin'
  },
  {
    component: RegisterClienteComponent,
    path: 'register-cliente'
  }
];
