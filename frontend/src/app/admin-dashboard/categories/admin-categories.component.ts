// Étudiant 2 : gestion des catégories de cuisine par l'administrateur (module 7)
// Ajouter, modifier, supprimer une catégorie de cuisine (Pizza, Tunisien, Fast-food...).
// Ces catégories servent de "type de cuisine" pour les restaurants et de filtre sur la page d'accueil.
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/restaurant.model';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <h2 class="mb-1">Catégories de cuisine</h2>
      <p class="text-muted">Types de cuisine proposés aux restaurants et affichés sur la page d'accueil.</p>

      <div *ngIf="message" class="alert alert-success py-2">{{ message }}</div>
      <div *ngIf="error" class="alert alert-danger py-2">{{ error }}</div>

      <div class="row g-4">
        <div class="col-lg-7">
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead><tr><th>Nom</th><th>Description</th><th class="text-end">Actions</th></tr></thead>
              <tbody>
                <tr *ngFor="let c of categories">
                  <td class="fw-semibold">{{ c.nom }}</td>
                  <td class="text-muted">{{ c.description }}</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(c)">Modifier</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(c)">Supprimer</button>
                  </td>
                </tr>
                <tr *ngIf="!categories.length"><td colspan="3" class="text-center text-muted">Aucune catégorie</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="card shadow-sm">
            <div class="card-body">
              <h5>{{ editingId ? 'Modifier la catégorie' : 'Ajouter une catégorie' }}</h5>
              <form (ngSubmit)="save()" #f="ngForm">
                <div class="mb-3">
                  <label class="form-label" for="nom">Nom *</label>
                  <input id="nom" class="form-control" name="nom" [(ngModel)]="form.nom" required maxlength="50" />
                </div>
                <div class="mb-3">
                  <label class="form-label" for="description">Description</label>
                  <textarea id="description" class="form-control" rows="2" name="description" [(ngModel)]="form.description" maxlength="300"></textarea>
                </div>
                <button class="btn btn-success me-2" type="submit" [disabled]="f.invalid">Enregistrer</button>
                <button *ngIf="editingId" class="btn btn-secondary" type="button" (click)="reset()">Annuler</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminCategoriesComponent implements OnInit {
  private service = inject(CategoryService);

  categories: Category[] = [];
  form = { nom: '', description: '' };
  editingId: string | null = null;
  message = '';
  error = '';

  ngOnInit() { this.load(); }

  load() {
    this.service.general().subscribe({
      next: (c) => (this.categories = c),
      error: () => (this.error = 'Chargement impossible'),
    });
  }

  edit(c: Category) {
    this.editingId = c._id;
    this.form = { nom: c.nom, description: c.description || '' };
  }

  reset() {
    this.editingId = null;
    this.form = { nom: '', description: '' };
  }

  save() {
    const req = this.editingId
      ? this.service.update(this.editingId, this.form)
      : this.service.create({ ...this.form, restaurant: null });
    req.subscribe({
      next: () => { this.ok(this.editingId ? 'Catégorie modifiée' : 'Catégorie ajoutée'); this.reset(); this.load(); },
      error: (e) => this.fail(e.error?.message || "Erreur lors de l'enregistrement"),
    });
  }

  remove(c: Category) {
    if (!confirm(`Supprimer la catégorie « ${c.nom} » ?`)) return;
    this.service.delete(c._id).subscribe({
      next: () => { this.ok('Catégorie supprimée'); this.load(); },
      error: (e) => this.fail(e.error?.message || 'Suppression impossible'),
    });
  }

  private ok(m: string) { this.message = m; this.error = ''; setTimeout(() => (this.message = ''), 3000); }
  private fail(m: string) { this.error = m; this.message = ''; }
}
