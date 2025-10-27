import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AsideComponent } from "./shared/aside/aside.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AsideComponent, CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  private router = inject(Router);

  title = 'ejemploFire';

  // hide the top nav for auth pages (login / register)
  get showNav() {
    const url = this.router.url || '';
    // consider any route that contains 'login' or 'register' as an auth page
    return !(url.includes('login') || url.includes('register'));
  }
}
