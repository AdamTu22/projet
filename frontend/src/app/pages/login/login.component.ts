// PROVISOIRE : page de connexion simple (reprise du stub de l'Étudiant 3) en attendant
// la vraie page de l'Étudiant 1 (validation des champs, messages, design).
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container mt-4 mx-auto" style="max-width: 380px">
      <h1 class="h4 mb-1">Connexion</h1>
      <p class="small text-body-secondary">Comptes de test créés par <code>npm run seed</code> (mot de passe Password123).</p>
      @if (error()) {
        <div class="alert alert-danger py-2">{{ error() }}</div>
      }
      <form (ngSubmit)="submit()">
        <div class="mb-2">
          <label class="form-label" for="email">Email</label>
          <input id="email" type="email" class="form-control" name="email" [(ngModel)]="email" required autocomplete="username" />
        </div>
        <div class="mb-3">
          <label class="form-label" for="password">Mot de passe</label>
          <input id="password" type="password" class="form-control" name="password" [(ngModel)]="password" required autocomplete="current-password" />
        </div>
        <button class="btn btn-success w-100" type="submit">Se connecter</button>
      </form>
      <div class="mt-3 small">
        Comptes de test :
        <button type="button" class="btn btn-link btn-sm p-0" (click)="email = 'client@foodexpress.com'">client</button> ·
        <button type="button" class="btn btn-link btn-sm p-0" (click)="email = 'resto1@foodexpress.com'">resto1</button> ·
        <button type="button" class="btn btn-link btn-sm p-0" (click)="email = 'resto2@foodexpress.com'">resto2</button> ·
        <button type="button" class="btn btn-link btn-sm p-0" (click)="email = 'admin@foodexpress.com'">admin</button>
      </div>
      <p class="mt-3 small">Pas encore de compte ? <a routerLink="/register">Inscription</a></p>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  email = '';
  password = '';
  error = signal<string | null>(null);

  submit(): void {
    this.error.set(null);
    this.auth.login(this.email, this.password).subscribe({
      next: ({ user }) => {
        // Redirection vers l'espace correspondant au rôle (cahier des charges 3.2)
        const home: Record<string, string> = {
          client: '/',
          restaurateur: '/restaurant-dashboard',
          admin: '/admin-dashboard/statistics',
        };
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || home[user.role] || '/');
      },
      error: (err) => this.error.set(err.error?.message ?? 'Connexion impossible'),
    });
  }
}
