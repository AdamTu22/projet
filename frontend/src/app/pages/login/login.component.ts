// Étudiant 1 : page de connexion (email + mot de passe), redirection selon le rôle (cahier des charges 3.2)
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-5">
      <div class="card shadow-sm mx-auto" style="max-width: 420px">
        <div class="card-body p-4">
          <h1 class="h4 mb-1 text-center">Connexion</h1>
          <p class="text-muted text-center small mb-4">Accédez à votre espace FoodExpress</p>

          <div *ngIf="error" class="alert alert-danger py-2">{{ error }}</div>

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="mb-3">
              <label class="form-label" for="email">Email</label>
              <input id="email" type="email" class="form-control" formControlName="email" autocomplete="username"
                     [class.is-invalid]="invalid('email')" />
              <div class="invalid-feedback">Saisissez une adresse email valide.</div>
            </div>
            <div class="mb-3">
              <label class="form-label" for="password">Mot de passe</label>
              <input id="password" type="password" class="form-control" formControlName="password" autocomplete="current-password"
                     [class.is-invalid]="invalid('password')" />
              <div class="invalid-feedback">Le mot de passe est obligatoire.</div>
            </div>
            <button class="btn btn-success w-100" type="submit" [disabled]="loading">
              {{ loading ? 'Connexion...' : 'Se connecter' }}
            </button>
          </form>

          <p class="mt-3 mb-0 text-center small">Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>

          <div class="border-top mt-3 pt-3 small text-muted">
            Comptes de démonstration (mot de passe <code>Password123</code>) :
            <button type="button" class="btn btn-link btn-sm p-0" (click)="fill('client@foodexpress.com')">client</button> ·
            <button type="button" class="btn btn-link btn-sm p-0" (click)="fill('resto1@foodexpress.com')">restaurateur</button> ·
            <button type="button" class="btn btn-link btn-sm p-0" (click)="fill('admin@foodexpress.com')">admin</button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  error = '';
  loading = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  invalid(name: 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  fill(email: string) {
    this.form.setValue({ email, password: 'Password123' });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error = '';
    this.loading = true;
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: ({ user }) => {
        this.loading = false;
        // Redirection vers l'espace correspondant au rôle
        const home: Record<string, string> = {
          client: '/',
          restaurateur: '/restaurant-dashboard',
          admin: '/admin-dashboard/statistics',
        };
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || home[user.role] || '/');
      },
      error: (err) => {
        this.loading = false;
        // status 0 = le serveur ne répond pas (API arrêtée, mauvais port ou CORS)
        this.error = err.status === 0
          ? "Impossible de joindre le serveur (API sur le port 5000). Vérifiez que le backend est démarré."
          : err.error?.message ?? 'Connexion impossible. Vérifiez que le serveur est démarré.';
      },
    });
  }
}
