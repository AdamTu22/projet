// PROVISOIRE : écrit par l'Étudiant 3 en attendant le front de l'Étudiant 1 (non livré).
// L'Étudiant 1 peut le garder, le compléter ou le remplacer en gardant les mêmes noms.
// Utilisé par : navbar, guards, interceptor, login. Réponse du backend : { token, user: { _id, nom, prenom, email, role } }
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export type Role = 'client' | 'restaurateur' | 'admin';
export interface AuthUser {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
}

const TOKEN_KEY = 'fe_token';
const USER_KEY = 'fe_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  readonly currentUser = signal<AuthUser | null>(this.readUser());
  readonly isLoggedIn = computed(() => !!this.currentUser());

  login(email: string, password: string): Observable<{ token: string; user: AuthUser }> {
    return this.http.post<{ token: string; user: AuthUser }>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(({ token, user }) => {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.currentUser.set(user);
      })
    );
  }

  // Inscription (POST /api/auth/register) : à brancher sur la page register de l'Étudiant 1
  register(data: { nom: string; prenom: string; email: string; telephone: string; password: string; confirmPassword: string }): Observable<{ token: string; user: AuthUser }> {
    return this.http.post<{ token: string; user: AuthUser }>(`${environment.apiUrl}/auth/register`, data).pipe(
      tap(({ token, user }) => {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.currentUser.set(user);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private readUser(): AuthUser | null {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  }
}
