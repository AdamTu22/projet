// Étudiant 1 : gestion des utilisateurs par l'administrateur (module 7)
// Consulter la liste, rechercher, filtrer par rôle, activer ou désactiver un compte.
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, AuthUser } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 class="mb-1">Gestion des utilisateurs</h2>
          <p class="text-muted mb-0">{{ total }} compte(s)</p>
        </div>
      </div>

      <div *ngIf="message" class="alert alert-success py-2">{{ message }}</div>
      <div *ngIf="error" class="alert alert-danger py-2">{{ error }}</div>

      <form class="row g-2 mb-3" (ngSubmit)="search()">
        <div class="col-md-5">
          <input class="form-control" name="q" [(ngModel)]="q" placeholder="Rechercher (nom, prénom, email, téléphone)" />
        </div>
        <div class="col-6 col-md-3">
          <select class="form-select" name="role" [(ngModel)]="role" (change)="search()">
            <option value="">Tous les rôles</option>
            <option value="client">Clients</option>
            <option value="restaurateur">Restaurateurs</option>
            <option value="admin">Administrateurs</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select" name="isActive" [(ngModel)]="isActive" (change)="search()">
            <option value="">Tous</option>
            <option value="true">Actifs</option>
            <option value="false">Désactivés</option>
          </select>
        </div>
        <div class="col-md-2 d-grid">
          <button class="btn btn-success" type="submit">Rechercher</button>
        </div>
      </form>

      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead>
            <tr><th>Nom</th><th>Email</th><th class="d-none d-md-table-cell">Téléphone</th><th>Rôle</th><th>État</th><th class="text-end">Action</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of users">
              <td>{{ u.prenom }} {{ u.nom }}</td>
              <td>{{ u.email }}</td>
              <td class="d-none d-md-table-cell">{{ u.telephone }}</td>
              <td>{{ roleLabels[u.role] }}</td>
              <td>
                <span class="badge" [ngClass]="u.isActive ? 'bg-success' : 'bg-secondary'">{{ u.isActive ? 'Actif' : 'Désactivé' }}</span>
              </td>
              <td class="text-end">
                <ng-container *ngIf="u._id !== myId; else me">
                  <button *ngIf="u.isActive" class="btn btn-sm btn-outline-danger" (click)="toggle(u)">Désactiver</button>
                  <button *ngIf="!u.isActive" class="btn btn-sm btn-outline-success" (click)="toggle(u)">Activer</button>
                </ng-container>
                <ng-template #me><span class="text-muted small">Vous</span></ng-template>
              </td>
            </tr>
            <tr *ngIf="!users.length"><td colspan="6" class="text-center text-muted">Aucun utilisateur trouvé</td></tr>
          </tbody>
        </table>
      </div>

      <nav *ngIf="totalPages > 1" class="d-flex justify-content-center">
        <ul class="pagination">
          <li class="page-item" [class.disabled]="page === 1"><button class="page-link" (click)="go(page - 1)">Précédent</button></li>
          <li class="page-item disabled"><span class="page-link">Page {{ page }} / {{ totalPages }}</span></li>
          <li class="page-item" [class.disabled]="page === totalPages"><button class="page-link" (click)="go(page + 1)">Suivant</button></li>
        </ul>
      </nav>
    </div>
  `,
})
export class UsersComponent implements OnInit {
  private service = inject(UserService);
  myId = inject(AuthService).currentUser()?._id;

  users: AuthUser[] = [];
  q = '';
  role = '';
  isActive = '';
  page = 1;
  totalPages = 1;
  total = 0;
  message = '';
  error = '';
  roleLabels: Record<string, string> = { client: 'Client', restaurateur: 'Restaurateur', admin: 'Admin' };

  ngOnInit() { this.load(); }

  search() { this.page = 1; this.load(); }

  go(p: number) { this.page = p; this.load(); }

  load() {
    this.service.getUsers({ search: this.q, role: this.role, isActive: this.isActive, page: this.page, limit: 10 }).subscribe({
      next: (res) => { this.users = res.users; this.total = res.total; this.totalPages = res.totalPages || 1; },
      error: (e) => (this.error = e.error?.message || 'Chargement impossible'),
    });
  }

  toggle(u: AuthUser) {
    const action = u.isActive ? 'désactiver' : 'activer';
    if (!confirm(`Voulez-vous ${action} le compte de ${u.prenom} ${u.nom} ?`)) return;
    this.service.setActive(u._id, !u.isActive).subscribe({
      next: (res) => { this.ok(res.message); this.load(); },
      error: (e) => { this.error = e.error?.message || 'Action impossible'; this.message = ''; },
    });
  }

  private ok(m: string) { this.message = m; this.error = ''; setTimeout(() => (this.message = ''), 3000); }
}
