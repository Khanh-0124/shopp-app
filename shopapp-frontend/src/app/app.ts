import { Component, signal, HostListener, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { LoadingComponent } from './loading/loading';
import { ToastComponent } from './shared/toast/toast';
import { CommonModule } from '@angular/common'; // Fix lint error

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    LoadingComponent,
    ToastComponent,
    CommonModule, // To use ngFor
  ],
  template: `
    <app-loading></app-loading>
    <app-toast></app-toast>
    <router-outlet></router-outlet>
    
    <!-- Floating Contact Buttons -->
    @if (!isAdminRoute()) {
      <div class="floating-contact-wrapper">
        <!-- ... (rest of template) ... -->
        <!-- Phone/Hotline Button -->
        <a href="tel:0336969201" class="contact-floating-item phone-floating">
          <div class="contact-tooltip">Gọi hotline</div>
          <div class="contact-icon-container">
            <img src="/icons/phone.png" alt="Phone Contact">
          </div>
        </a>

        <!-- Zalo Button -->
        <a href="https://zalo.me/0336969201" target="_blank" class="contact-floating-item zalo-floating">
          <div class="contact-tooltip">Chat Zalo</div>
          <div class="contact-icon-container">
            <img src="/icons/zalo.svg" alt="Zalo Contact">
          </div>
        </a>
      </div>
    }
  `,
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('shopapp-angular');
  private router = inject(Router);

  isAdminRoute(): boolean {
    return this.router.url.startsWith('/admin');
  }
}
