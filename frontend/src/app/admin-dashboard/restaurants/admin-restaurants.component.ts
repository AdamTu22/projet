import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Category, Restaurant } from '../../core/models/restaurant.model';
import { UserService } from '../../core/services/user.service';
import { AuthUser } from '../../core/services/auth.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-restaurants',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2>Gestion des restaurants</h2>
        <button class="btn btn-success" (click)="openForm()">+ Ajouter</button>
      </div>

      <div *ngIf="message" class="alert alert-success py-2">{{ message }}</div>
      <div *ngIf="error" class="alert alert-danger py-2">{{ error }}</div>

      <div class="mb-3 d-flex gap-2">
        <select class="form-select w-auto" [(ngModel)]="statusFilter" (change)="load()">
          <option value="">Tous les statuts</option>
          <option value="en_attente">En attente</option>
          <option value="valide">Validés</option>
          <option value="suspendu">Suspendus</option>
        </select>
      </div>

      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead><tr><th>Nom</th><th>Cuisine</th><th class="d-none d-md-table-cell">Adresse</th><th class="d-none d-lg-table-cell">Propriétaire</th><th>Statut</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let r of restaurants">
              <td>{{ r.nom }}</td>
              <td>{{ r.typeCuisine }}</td>
              <td class="d-none d-md-table-cell">{{ r.adresse }}</td>
              <td class="d-none d-lg-table-cell">{{ r.owner?.prenom }} {{ r.owner?.nom }}</td>
              <td>
                <span class="badge" [ngClass]="{'bg-warning text-dark': r.statut==='en_attente','bg-success': r.statut==='valide','bg-danger': r.statut==='suspendu'}">
                  {{ labels[r.statut] }}
                </span>
              </td>
              <td class="text-end">
                <button class="btn btn-sm btn-outline-success me-1" *ngIf="r.statut !== 'valide'" (click)="setStatus(r, 'valide')">Valider</button>
                <button class="btn btn-sm btn-outline-warning me-1" *ngIf="r.statut === 'valide'" (click)="setStatus(r, 'suspendu')">Suspendre</button>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openForm(r)">Modifier</button>
                <button class="btn btn-sm btn-outline-danger" (click)="remove(r)">Supprimer</button>
              </td>
            </tr>
            <tr *ngIf="!restaurants.length"><td colspan="6" class="text-center text-muted">Aucun restaurant</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Formulaire ajout / modification -->
      <div *ngIf="showForm" class="card mt-4">
        <div class="card-body">
          <h5>{{ editingId ? 'Modifier' : 'Ajouter' }} un restaurant</h5>
          <form class="row g-3" (ngSubmit)="save()" #f="ngForm">
            <div class="col-md-6"><label class="form-label">Nom *</label>
              <input class="form-control" name="nom" [(ngModel)]="form.nom" required /></div>
            <div class="col-md-6"><label class="form-label">Type de cuisine *</label>
              <select class="form-select" name="typeCuisine" [(ngModel)]="form.typeCuisine" required>
                <option *ngFor="let c of categories" [value]="c.nom">{{ c.nom }}</option>
              </select></div>
            <div class="col-md-6"><label class="form-label">Propriétaire (restaurateur) *</label>
              <select class="form-select" name="ownerId" [(ngModel)]="form.ownerId" required>
                <option *ngFor="let u of restaurateurs" [value]="u._id">{{ u.prenom }} {{ u.nom }} ({{ u.email }})</option>
              </select></div>
            <div class="col-md-6"><label class="form-label">Adresse *</label>
              <input class="form-control" name="adresse" [(ngModel)]="form.adresse" required /></div>
            <div class="col-md-4"><label class="form-label">Horaires</label>
              <input class="form-control" name="horaires" [(ngModel)]="form.horaires" placeholder="10:00 - 23:00" /></div>
                        <div class="col-md-4"><label class="form-label">Frais de livraison (DT)</label>
              <input class="form-control" type="number" min="0" name="fraisLivraison" [(ngModel)]="form.fraisLivraison" /></div>
            <div class="col-md-4"><label class="form-label">Image (URL)</label>
              <input class="form-control" name="image" [(ngModel)]="form.image" /></div>
            <div class="col-12"><label class="form-label">Description</label>
              <textarea class="form-control" rows="2" name="description" [(ngModel)]="form.description"></textarea></div>
            <div class="col-12 form-check ms-2">
              <input class="form-check-input" type="checkbox" id="isOpen" name="isOpen" [(ngModel)]="form.isOpen" />
              <label class="form-check-label" for="isOpen">Ouvert</label>
            </div>
            <div class="col-12">
              <button class="btn btn-primary me-2" type="submit" [disabled]="f.invalid">Enregistrer</button>
              <button class="btn btn-secondary" type="button" (click)="showForm = false">Annuler</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class AdminRestaurantsComponent implements OnInit {
  restaurants: Restaurant[] = [];
  categories: Category[] = [];
  restaurateurs: AuthUser[] = [];
  statusFilter = '';
  showForm = false;
  editingId: string | null = null;
  form: any = {};
  message = '';
  error = '';
  labels: Record<string, string> = { en_attente: 'En attente', valide: 'Validé', suspendu: 'Suspendu' };

  constructor(private service: RestaurantService, private users: UserService) {}

  ngOnInit() {
    this.load();
    this.service.getCategories().subscribe((c) => (this.categories = c));
    // Comptes restaurateurs actifs, pour choisir le propriétaire d'un restaurant
    this.users.getUsers({ role: 'restaurateur', isActive: 'true', limit: 100 }).subscribe((res) => (this.restaurateurs = res.users));
  }

  load() {
    this.service.getAllAdmin({ statut: this.statusFilter, limit: 50 }).subscribe({
      next: (res) => (this.restaurants = res.data),
      error: () => this.fail('Chargement impossible'),
    });
  }

  openForm(r?: Restaurant) {
    this.editingId = r?._id ?? null;
    this.form = r
      ? { ...r, ownerId: r.owner?._id || r.owner }
      : { isOpen: true, fraisLivraison: 0, horaires: '10:00 - 23:00' };
    this.showForm = true;
  }

  save() {
    const { _id, statut, owner, ownerId, createdAt, updatedAt, __v, ...rest } = this.form;
    const body = { ...rest, owner: ownerId };
    const req = this.editingId
      ? this.service.update(this.editingId, body)
      : this.service.create(body);
    req.subscribe({
      next: () => { this.ok('Restaurant enregistré'); this.showForm = false; this.load(); },
      error: (e) => this.fail(e.error?.message || 'Erreur lors de l\'enregistrement'),
    });
  }

  setStatus(r: Restaurant, statut: 'valide' | 'suspendu') {
    this.service.setStatus(r._id, statut).subscribe({
      next: () => { this.ok(statut === 'valide' ? 'Restaurant validé' : 'Restaurant suspendu'); this.load(); },
      error: () => this.fail('Action impossible'),
    });
  }

  remove(r: Restaurant) {
    if (!confirm(`Supprimer « ${r.nom} » ?`)) return;
    this.service.delete(r._id).subscribe({
      next: () => { this.ok('Restaurant supprimé'); this.load(); },
      error: () => this.fail('Suppression impossible'),
    });
  }

  private ok(m: string) { this.message = m; this.error = ''; setTimeout(() => (this.message = ''), 3000); }
  private fail(m: string) { this.error = m; this.message = ''; }
}
