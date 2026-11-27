// Étudiant 1 : service d'authentification (connexion, inscription, profil).
// Utilisé par : navbar, guards, interceptor, login, register, profile.
// Réponse du backend : { token, user: { _id, nom, prenom, email, telephone, role } }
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
  telephone?: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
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

  // Inscription (POST /api/auth/register) : le compte créé a le rôle client
  register(data: { nom: string; prenom: string; email: string; telephone: string; password: string; confirmPassword: string }): Observable<{ token: string; user: AuthUser }> {
    return this.http.post<{ token: string; user: AuthUser }>(`${environment.apiUrl}/auth/register`, data).pipe(
      tap(({ token, user }) => {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.currentUser.set(user);
      })
    );
  }

  // Profil complet de l'utilisateur connecté (GET /api/auth/me)
  getMe(): Observable<{ user: AuthUser }> {
    return this.http.get<{ user: AuthUser }>(`${environment.apiUrl}/auth/me`);
  }

  // Modifier nom, prénom, téléphone (PUT /api/users/me)
  updateProfile(data: { nom: string; prenom: string; telephone: string }): Observable<{ message: string; user: AuthUser }> {
    return this.http.put<{ message: string; user: AuthUser }>(`${environment.apiUrl}/users/me`, data).pipe(
      tap(({ user }) => this.saveUser(user))
    );
  }

  // Changer le mot de passe (PUT /api/users/me/password)
  changePassword(currentPassword: string, newPassword: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${environment.apiUrl}/users/me/password`, { currentPassword, newPassword });
  }

  // Met à jour l'utilisateur gardé dans le navigateur (après modification du profil)
  saveUser(user: AuthUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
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
