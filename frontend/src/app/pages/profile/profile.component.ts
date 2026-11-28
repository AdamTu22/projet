// Étudiant 1 : page profil (cahier des charges 3.3)
// Consulter ses informations, modifier nom/prénom/téléphone, changer le mot de passe,
// accéder à ses anciennes commandes et se déconnecter.
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, AuthUser } from '../../core/services/auth.service';

const samePassword = (group: AbstractControl): ValidationErrors | null =>
  group.get('newPassword')?.value === group.get('confirmPassword')?.value ? null : { mismatch: true };

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 class="h3 mb-1">Mon profil</h1>
          <p class="text-muted mb-0" *ngIf="user">
            {{ user.prenom }} {{ user.nom }} · <span class="badge bg-secondary">{{ roleLabels[user.role] }}</span>
          </p>
        </div>
        <div class="d-flex gap-2">
          <a *ngIf="user?.role === 'client'" class="btn btn-outline-success" routerLink="/my-orders">Mes commandes</a>
          <button class="btn btn-outline-danger" (click)="logout()">Se déconnecter</button>
        </div>
      </div>

      <div class="row g-4">
        <!-- Informations personnelles -->
        <div class="col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-body">
              <h2 class="h5 mb-3">Informations personnelles</h2>
              <div *ngIf="infoMessage" class="alert alert-success py-2">{{ infoMessage }}</div>
              <div *ngIf="infoError" class="alert alert-danger py-2">{{ infoError }}</div>

              <form [formGroup]="infoForm" (ngSubmit)="saveInfo()" novalidate>
                <div class="mb-3">
                  <label class="form-label" for="email">Email</label>
                  <input id="email" class="form-control" [value]="user?.email || ''" disabled />
                  <small class="text-muted">L'email ne peut pas être modifié.</small>
                </div>
                <div class="row g-3 mb-3">
                  <div class="col-sm-6">
                    <label class="form-label" for="nom">Nom</label>
                    <input id="nom" class="form-control" formControlName="nom" [class.is-invalid]="bad(infoForm.controls.nom)" />
                    <div class="invalid-feedback">Le nom est obligatoire.</div>
                  </div>
                  <div class="col-sm-6">
                    <label class="form-label" for="prenom">Prénom</label>
                    <input id="prenom" class="form-control" formControlName="prenom" [class.is-invalid]="bad(infoForm.controls.prenom)" />
                    <div class="invalid-feedback">Le prénom est obligatoire.</div>
                  </div>
                </div>
                <div class="mb-3">
                  <label class="form-label" for="telephone">Téléphone</label>
                  <input id="telephone" class="form-control" formControlName="telephone" [class.is-invalid]="bad(infoForm.controls.telephone)" />
                  <div class="invalid-feedback">Entre 8 et 15 chiffres.</div>
                </div>
                <button class="btn btn-success" type="submit" [disabled]="savingInfo">Enregistrer</button>
              </form>
            </div>
          </div>
        </div>

        <!-- Mot de passe -->
        <div class="col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-body">
              <h2 class="h5 mb-3">Changer le mot de passe</h2>
              <div *ngIf="pwdMessage" class="alert alert-success py-2">{{ pwdMessage }}</div>
              <div *ngIf="pwdError" class="alert alert-danger py-2">{{ pwdError }}</div>

              <form [formGroup]="pwdForm" (ngSubmit)="savePassword()" novalidate>
                <div class="mb-3">
                  <label class="form-label" for="currentPassword">Mot de passe actuel</label>
                  <input id="currentPassword" type="password" class="form-control" formControlName="currentPassword"
                         autocomplete="current-password" [class.is-invalid]="bad(pwdForm.controls.currentPassword)" />
                  <div class="invalid-feedback">Obligatoire.</div>
                </div>
                <div class="mb-3">
                  <label class="form-label" for="newPassword">Nouveau mot de passe</label>
                  <input id="newPassword" type="password" class="form-control" formControlName="newPassword"
                         autocomplete="new-password" [class.is-invalid]="bad(pwdForm.controls.newPassword)" />
                  <div class="invalid-feedback">8 caractères minimum, avec une majuscule, une minuscule et un chiffre.</div>
                </div>
                <div class="mb-3">
                  <label class="form-label" for="confirmPassword">Confirmation</label>
                  <input id="confirmPassword" type="password" class="form-control" formControlName="confirmPassword"
                         autocomplete="new-password"
                         [class.is-invalid]="(pwdForm.controls.confirmPassword.touched) && pwdForm.hasError('mismatch')" />
                  <div class="invalid-feedback">La confirmation ne correspond pas.</div>
                </div>
                <button class="btn btn-primary" type="submit" [disabled]="savingPwd">Modifier le mot de passe</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  user: AuthUser | null = this.auth.currentUser();
  roleLabels: Record<string, string> = { client: 'Client', restaurateur: 'Restaurateur', admin: 'Administrateur' };

  infoMessage = ''; infoError = ''; savingInfo = false;
  pwdMessage = ''; pwdError = ''; savingPwd = false;

  infoForm = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(50)]],
    prenom: ['', [Validators.required, Validators.maxLength(50)]],
    telephone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
  });

  pwdForm = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(64),
                         Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).+$/)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: samePassword }
  );

  ngOnInit() {
    // Données à jour depuis le serveur (GET /api/auth/me)
    this.auth.getMe().subscribe({
      next: ({ user }) => {
        this.user = user;
        this.infoForm.patchValue({ nom: user.nom, prenom: user.prenom, telephone: user.telephone || '' });
      },
      error: () => (this.infoError = 'Impossible de charger le profil'),
    });
  }

  bad(c: AbstractControl): boolean {
    return c.invalid && (c.touched || c.dirty);
  }

  saveInfo() {
    if (this.infoForm.invalid) { this.infoForm.markAllAsTouched(); return; }
    this.savingInfo = true; this.infoMessage = ''; this.infoError = '';
    this.auth.updateProfile(this.infoForm.getRawValue()).subscribe({
      next: ({ user }) => { this.user = user; this.savingInfo = false; this.infoMessage = 'Profil mis à jour'; },
      error: (e) => { this.savingInfo = false; this.infoError = e.error?.message || 'Modification impossible'; },
    });
  }

  savePassword() {
    if (this.pwdForm.invalid) { this.pwdForm.markAllAsTouched(); return; }
    this.savingPwd = true; this.pwdMessage = ''; this.pwdError = '';
    const { currentPassword, newPassword } = this.pwdForm.getRawValue();
    this.auth.changePassword(currentPassword, newPassword).subscribe({
      next: () => { this.savingPwd = false; this.pwdMessage = 'Mot de passe modifié'; this.pwdForm.reset(); },
      error: (e) => { this.savingPwd = false; this.pwdError = e.error?.message || 'Modification impossible'; },
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
