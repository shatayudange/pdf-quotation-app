import { Injectable, signal } from '@angular/core';

// NOTE: This is a simple client-side gate, not real security.
// Credentials live in the compiled JS and can be read by anyone
// who opens browser dev tools. Use only to keep casual visitors out,
// never for protecting sensitive data.
const VALID_USERNAME = 'TejuShemdi';
const VALID_PASSWORD = 'ShatayuTheGreatest';

const SESSION_KEY = 'quotationAppAuthed';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // signal so the template reacts immediately on login/logout
  isAuthenticated = signal<boolean>(sessionStorage.getItem(SESSION_KEY) === 'true');

  login(username: string, password: string): boolean {
    const success = username === VALID_USERNAME && password === VALID_PASSWORD;
    if (success) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      this.isAuthenticated.set(true);
    }
    return success;
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.isAuthenticated.set(false);
  }
}
