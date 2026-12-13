import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { QuotationFormComponent } from './quotation-form/quotation-form.component';
import { QuickQuotationComponent } from './quick-quotation/quick-quotation.component';
import { LoginComponent } from './login/login.component';
import { AuthService } from './auth.service';

// 'home' = the two option cards shown right after login
export type AppMode = 'home' | 'standard' | 'quick';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, QuotationFormComponent, QuickQuotationComponent, LoginComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Quotation App 2.0';

  mode = signal<AppMode>('home');

  constructor(public authService: AuthService) {}

  setMode(mode: AppMode): void {
    this.mode.set(mode);
  }

  logout(): void {
    this.mode.set('home'); // next login starts at the option cards again
    this.authService.logout();
  }
}
