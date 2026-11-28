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
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex; align-items: center;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
      padding: 40px 16px;
    }
    .auth-card {
      background: #fff;
      border-radius: 20px;
      padding: 2.5rem 2rem;
      width: 100%; max-width: 440px;
      margin: 0 auto;
      box-shadow: 0 20px 60px rgba(0,0,0,.3);
    }
    .auth-logo { font-size: 2.4rem; margin-bottom: .5rem; }
    .auth-title { font-family: 'Poppins',sans-serif; font-weight: 800; font-size: 1.7rem; margin-bottom: .2rem; }
    .auth-sub   { color: #888; font-size: .92rem; margin-bottom: 1.8rem; }
    .form-label { font-weight: 700; font-size: .88rem; color: #444; }
    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #FF6B2B, #e55a1a);
      color: #fff; border: none; border-radius: 12px;
      padding: 13px; font-size: 1rem; font-weight: 700;
      cursor: pointer; transition: all .2s;
      margin-top: .5rem;
    }
    .btn-submit:hover:not(:disabled) { opacity: .9; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(255,107,43,.35); }
    .btn-submit:disabled { opacity: .65; cursor: not-allowed; }
    .demo-box { background: #f8f9fa; border-radius: 12px; padding: 1rem 1.1rem; margin-top: 1.4rem; font-size: .85rem; }
    .demo-box strong { display: block; margin-bottom: .4rem; color: #333; }
    .demo-btn { background: none; border: 1.5px solid #dee2e6; border-radius: 8px; padding: 3px 10px; font-size: .82rem; font-weight: 600; cursor: pointer; color: #555; transition: all .2s; }
    .demo-btn:hover { border-color: #FF6B2B; color: #FF6B2B; }
    .link { color: #FF6B2B; font-weight: 700; text-decoration: none; }
    .link:hover { text-decoration: underline; }
  `],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="text-center">
          <div class="auth-logo">🍔</div>
          <h1 class="auth-title">Connexion</h1>
          <p class="auth-sub">Accédez à votre espace FoodExpress</p>
        </div>

        <div *ngIf="error" class="alert alert-danger py-2" style="border-radius:10px; font-size:.9rem">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="mb-3">
            <label class="form-label" for="email">Adresse email</label>
            <input id="email" type="email" class="form-control" formControlName="email" autocomplete="username"
                   [class.is-invalid]="invalid('email')" placeholder="exemple@email.com" />
            <div class="invalid-feedback">Saisissez une adresse email valide.</div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="password">Mot de passe</label>
            <input id="password" type="password" class="form-control" formControlName="password" autocomplete="current-password"
                   [class.is-invalid]="invalid('password')" placeholder="••••••••" />
            <div class="invalid-feedback">Le mot de passe est obligatoire.</div>
          </div>
          <button class="btn-submit" type="submit" [disabled]="loading">
            {{ loading ? '⏳ Connexion...' : 'Se connecter →' }}
          </button>
        </form>

        <p class="mt-3 mb-0 text-center" style="font-size:.9rem">
          Pas encore de compte ? <a class="link" routerLink="/register">Créer un compte</a>
        </p>

        <div class="demo-box">
          <strong>🧪 Comptes de démonstration (mot de passe : <code>Password123</code>)</strong>
          <div class="d-flex flex-wrap gap-2 mt-1">
            <button type="button" class="demo-btn" (click)="fill('client@foodexpress.com')">👤 Client</button>
            <button type="button" class="demo-btn" (click)="fill('resto1@foodexpress.com')">🏪 Restaurateur</button>
            <button type="button" class="demo-btn" (click)="fill('admin@foodexpress.com')">🛡️ Admin</button>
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
