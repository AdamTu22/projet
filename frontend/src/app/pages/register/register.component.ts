// Étudiant 1 : page d'inscription (cahier des charges 3.1)
// Champs : nom, prénom, email, téléphone, mot de passe, confirmation. Le compte créé a le rôle client.
// Les mêmes règles sont vérifiées par le serveur (validationMiddleware.js).
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// Le mot de passe et sa confirmation doivent être identiques
const samePassword = (group: AbstractControl): ValidationErrors | null =>
  group.get('password')?.value === group.get('confirmPassword')?.value ? null : { mismatch: true };

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styles: [`
    .auth-wrapper {
      min-height: 100vh; display: flex; align-items: center;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
      padding: 40px 16px;
    }
    .auth-card {
      background: #fff; border-radius: 20px; padding: 2.5rem 2rem;
      width: 100%; max-width: 580px; margin: 0 auto;
      box-shadow: 0 20px 60px rgba(0,0,0,.3);
    }
    .auth-logo  { font-size: 2.4rem; margin-bottom: .5rem; }
    .auth-title { font-family: 'Poppins',sans-serif; font-weight: 800; font-size: 1.7rem; margin-bottom: .2rem; }
    .auth-sub   { color: #888; font-size: .92rem; margin-bottom: 1.8rem; }
    .form-label { font-weight: 700; font-size: .88rem; color: #444; }
    .btn-submit {
      width: 100%; background: linear-gradient(135deg, #FF6B2B, #e55a1a);
      color: #fff; border: none; border-radius: 12px;
      padding: 13px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all .2s;
    }
    .btn-submit:hover:not(:disabled) { opacity:.9; transform:translateY(-1px); box-shadow:0 6px 20px rgba(255,107,43,.35); }
    .btn-submit:disabled { opacity:.65; cursor:not-allowed; }
    .link { color: #FF6B2B; font-weight: 700; text-decoration: none; }
    .link:hover { text-decoration: underline; }
    .hint { font-size: .82rem; color: #999; margin-top: .2rem; }
  `],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="text-center">
          <div class="auth-logo">🍔</div>
          <h1 class="auth-title">Créer un compte</h1>
          <p class="auth-sub">Inscrivez-vous pour commander vos repas</p>
        </div>

        <div *ngIf="error" class="alert alert-danger py-2" style="border-radius:10px; font-size:.9rem">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="row g-3">
          <div class="col-md-6">
            <label class="form-label" for="nom">Nom *</label>
            <input id="nom" class="form-control" formControlName="nom" placeholder="Dupont"
                   [class.is-invalid]="invalid('nom')" />
            <div class="invalid-feedback">Le nom est obligatoire (50 caractères max).</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="prenom">Prénom *</label>
            <input id="prenom" class="form-control" formControlName="prenom" placeholder="Jean"
                   [class.is-invalid]="invalid('prenom')" />
            <div class="invalid-feedback">Le prénom est obligatoire (50 caractères max).</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="email">Email *</label>
            <input id="email" type="email" class="form-control" formControlName="email"
                   autocomplete="email" placeholder="exemple@email.com"
                   [class.is-invalid]="invalid('email')" />
            <div class="invalid-feedback">Saisissez une adresse email valide.</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="telephone">Téléphone *</label>
            <input id="telephone" class="form-control" formControlName="telephone" placeholder="22123456"
                   [class.is-invalid]="invalid('telephone')" />
            <div class="invalid-feedback">Entre 8 et 15 chiffres.</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="password">Mot de passe *</label>
            <input id="password" type="password" class="form-control" formControlName="password"
                   autocomplete="new-password" placeholder="••••••••"
                   [class.is-invalid]="invalid('password')" />
            <div class="invalid-feedback">8 caractères min, une majuscule, une minuscule et un chiffre.</div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="confirmPassword">Confirmation *</label>
            <input id="confirmPassword" type="password" class="form-control" formControlName="confirmPassword"
                   autocomplete="new-password" placeholder="••••••••"
                   [class.is-invalid]="confirmInvalid()" />
            <div class="invalid-feedback">La confirmation ne correspond pas.</div>
          </div>
          <div class="col-12">
            <p class="hint">🔒 Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.</p>
          </div>
          <div class="col-12">
            <button class="btn-submit" type="submit" [disabled]="loading">
              {{ loading ? '⏳ Création du compte...' : "S'inscrire →" }}
            </button>
          </div>
        </form>

        <p class="mt-3 mb-0 text-center" style="font-size:.9rem">
          Déjà inscrit ? <a class="link" routerLink="/login">Se connecter</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = '';
  loading = false;

  form = this.fb.nonNullable.group(
    {
      nom: ['', [Validators.required, Validators.maxLength(50)]],
      prenom: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(64),
                      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).+$/)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: samePassword }
  );

  invalid(name: string): boolean {
    const c = this.form.get(name)!;
    return c.invalid && (c.touched || c.dirty);
  }

  confirmInvalid(): boolean {
    const c = this.form.controls.confirmPassword;
    return (c.touched || c.dirty) && (c.invalid || this.form.hasError('mismatch'));
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error = '';
    this.loading = true;
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/restaurants']); // nouveau client : direction les restaurants
      },
      error: (err) => {
        this.loading = false;
        // status 0 = le serveur ne répond pas (API arrêtée, mauvais port ou CORS)
        this.error = err.status === 0
          ? "Impossible de joindre le serveur (API sur le port 5000). Vérifiez que le backend est démarré."
          : err.error?.message ?? "Inscription impossible. Réessayez plus tard.";
      },
    });
  }
}
