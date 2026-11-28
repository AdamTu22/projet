// Étudiant 5 : "Mon restaurant" (module 6, espace restaurateur)
// - créer son restaurant (il reste "en attente" jusqu'à la validation par l'admin)
// - modifier ses informations : horaires, frais de livraison, image, ouvert/fermé...
// - gérer les catégories de plats du menu (Entrées, Pizzas, Boissons...)
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RestaurantService } from '../../core/services/restaurant.service';
import { CategoryService } from '../../core/services/category.service';
import { Category, Restaurant } from '../../core/models/restaurant.model';
import { CategoryRef } from '../../core/models/dish.model';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-my-restaurant',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 class="mb-1">Mon restaurant</h2>
          <p class="text-muted mb-0">Informations du restaurant et catégories du menu</p>
        </div>
        <div class="d-flex gap-2">
          <select *ngIf="restaurants.length > 1" class="form-select w-auto" [(ngModel)]="selectedId" (change)="select(selectedId)">
            <option *ngFor="let r of restaurants" [value]="r._id">{{ r.nom }}</option>
          </select>
          <button class="btn btn-outline-success" (click)="newRestaurant()">+ Nouveau restaurant</button>
        </div>
      </div>

      <div *ngIf="message" class="alert alert-success py-2">{{ message }}</div>
      <div *ngIf="error" class="alert alert-danger py-2">{{ error }}</div>

      <div *ngIf="loaded && !restaurants.length && !creating" class="alert alert-info">
        Vous n'avez pas encore de restaurant.
        <button class="btn btn-link p-0 align-baseline" (click)="newRestaurant()">Créer mon restaurant</button>
      </div>

      <div class="row g-4" *ngIf="creating || selectedId">
        <!-- Informations du restaurant -->
        <div class="col-lg-7">
          <div class="card shadow-sm">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="mb-0">{{ creating ? 'Nouveau restaurant' : 'Informations' }}</h5>
                <span *ngIf="!creating && current" class="badge"
                      [ngClass]="{'bg-warning text-dark': current.statut==='en_attente','bg-success': current.statut==='valide','bg-danger': current.statut==='suspendu'}">
                  {{ statutLabels[current.statut] }}
                </span>
              </div>
              <p *ngIf="!creating && current?.statut === 'en_attente'" class="small text-muted">
                Votre restaurant sera visible par les clients après validation par l'administrateur.
              </p>
              <p *ngIf="!creating && current?.statut === 'suspendu'" class="small text-danger">
                Votre restaurant a été suspendu par l'administrateur. Il n'est plus visible par les clients.
              </p>

              <form class="row g-3" (ngSubmit)="save()" #f="ngForm">
                <div class="col-md-6"><label class="form-label">Nom *</label>
                  <input class="form-control" name="nom" [(ngModel)]="form.nom" required maxlength="100" /></div>
                <div class="col-md-6"><label class="form-label">Type de cuisine *</label>
                  <select class="form-select" name="typeCuisine" [(ngModel)]="form.typeCuisine" required>
                    <option *ngFor="let c of cuisines" [value]="c.nom">{{ c.nom }}</option>
                  </select></div>
                <div class="col-12"><label class="form-label">Adresse *</label>
                  <input class="form-control" name="adresse" [(ngModel)]="form.adresse" required /></div>
                <div class="col-md-6"><label class="form-label">Horaires</label>
                  <input class="form-control" name="horaires" [(ngModel)]="form.horaires" placeholder="10:00 - 23:00" /></div>
                <div class="col-md-6"><label class="form-label">Frais de livraison (DT)</label>
                  <input class="form-control" type="number" min="0" step="0.5" name="fraisLivraison" [(ngModel)]="form.fraisLivraison" /></div>
                <div class="col-12"><label class="form-label">Image (URL)</label>
                  <input class="form-control" name="image" [(ngModel)]="form.image" placeholder="https://..." /></div>
                <div class="col-12"><label class="form-label">Description</label>
                  <textarea class="form-control" rows="3" name="description" [(ngModel)]="form.description" maxlength="1000"></textarea></div>
                <div class="col-12">
                  <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="isOpen" name="isOpen" [(ngModel)]="form.isOpen" />
                    <label class="form-check-label" for="isOpen">{{ form.isOpen ? 'Ouvert : les clients peuvent commander' : 'Fermé : les commandes sont bloquées' }}</label>
                  </div>
                </div>
                <div class="col-12">
                  <button class="btn btn-success me-2" type="submit" [disabled]="f.invalid">{{ creating ? 'Créer le restaurant' : 'Enregistrer' }}</button>
                  <button *ngIf="creating && restaurants.length" class="btn btn-secondary" type="button" (click)="cancelCreate()">Annuler</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Catégories du menu -->
        <div class="col-lg-5" *ngIf="!creating">
          <div class="card shadow-sm">
            <div class="card-body">
              <h5>Catégories du menu</h5>
              <p class="small text-muted">Les plats sont rangés dans ces catégories (Entrées, Pizzas, Desserts...).</p>
              <ul class="list-group mb-3">
                <li class="list-group-item d-flex justify-content-between align-items-center" *ngFor="let c of dishCategories">
                  <span>{{ c.nom }}</span>
                  <span class="text-nowrap">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="editCategory(c)">Modifier</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="removeCategory(c)">Supprimer</button>
                  </span>
                </li>
                <li class="list-group-item text-muted" *ngIf="!dishCategories.length">Aucune catégorie pour le moment</li>
              </ul>
              <form class="d-flex gap-2" (ngSubmit)="saveCategory()">
                <input class="form-control" name="catNom" [(ngModel)]="catNom" placeholder="Nouvelle catégorie" required maxlength="50" />
                <button class="btn btn-success text-nowrap" type="submit" [disabled]="!catNom.trim()">{{ catEditId ? 'Modifier' : 'Ajouter' }}</button>
                <button *ngIf="catEditId" class="btn btn-secondary" type="button" (click)="cancelCategory()">×</button>
              </form>
              <a class="btn btn-link px-0 mt-2" routerLink="/restaurant-dashboard/manage-dishes">Gérer les plats →</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MyRestaurantComponent implements OnInit {
  private restaurantService = inject(RestaurantService);
  private categoryService = inject(CategoryService);

  restaurants: Restaurant[] = [];
  cuisines: Category[] = [];
  dishCategories: CategoryRef[] = [];
  selectedId = '';
  current: Restaurant | null = null;
  creating = false;
  loaded = false;
  form: any = {};
  catNom = '';
  catEditId: string | null = null;
  message = '';
  error = '';
  statutLabels: Record<string, string> = { en_attente: 'En attente de validation', valide: 'Validé', suspendu: 'Suspendu' };

  ngOnInit() {
    this.restaurantService.getCategories().subscribe((c) => (this.cuisines = c));
    this.loadRestaurants();
  }

  loadRestaurants(selectId?: string) {
    this.restaurantService.getMine().subscribe({
      next: (list) => {
        this.restaurants = list;
        this.loaded = true;
        const id = selectId || this.selectedId || list[0]?._id;
        if (id) this.select(id);
      },
      error: () => this.fail('Chargement impossible'),
    });
  }

  select(id: string) {
    this.creating = false;
    this.selectedId = id;
    this.current = this.restaurants.find((r) => r._id === id) || null;
    if (!this.current) return;
    const { nom, description, adresse, typeCuisine, image, horaires, fraisLivraison, isOpen } = this.current;
    this.form = { nom, description, adresse, typeCuisine, image, horaires, fraisLivraison, isOpen };
    this.loadCategories();
  }

  newRestaurant() {
    this.creating = true;
    this.current = null;
    this.form = { isOpen: true, fraisLivraison: 0, horaires: '10:00 - 23:00' };
  }

  cancelCreate() {
    this.select(this.selectedId || this.restaurants[0]._id);
  }

  save() {
    if (this.creating) {
      this.restaurantService.create(this.form).subscribe({
        next: (r) => { this.ok("Restaurant créé. Il est en attente de validation par l'administrateur."); this.loadRestaurants(r._id); },
        error: (e) => this.fail(e.error?.message || 'Création impossible'),
      });
    } else {
      this.restaurantService.update(this.selectedId, this.form).subscribe({
        next: (r) => { this.ok('Informations enregistrées'); this.loadRestaurants(r._id); },
        error: (e) => this.fail(e.error?.message || 'Enregistrement impossible'),
      });
    }
  }

  // ----- Catégories du menu -----
  loadCategories() {
    this.categoryService.byRestaurant(this.selectedId).subscribe((c) => (this.dishCategories = c));
  }

  editCategory(c: CategoryRef) {
    this.catEditId = c._id;
    this.catNom = c.nom;
  }

  cancelCategory() {
    this.catEditId = null;
    this.catNom = '';
  }

  saveCategory() {
    const nom = this.catNom.trim();
    const req = this.catEditId
      ? this.categoryService.update(this.catEditId, { nom })
      : this.categoryService.create({ nom, restaurant: this.selectedId });
    req.subscribe({
      next: () => { this.ok('Catégorie enregistrée'); this.cancelCategory(); this.loadCategories(); },
      error: (e) => this.fail(e.error?.message || 'Enregistrement impossible'),
    });
  }

  removeCategory(c: CategoryRef) {
    if (!confirm(`Supprimer la catégorie « ${c.nom} » ?`)) return;
    this.categoryService.delete(c._id).subscribe({
      next: () => { this.ok('Catégorie supprimée'); this.loadCategories(); },
      error: (e) => this.fail(e.error?.message || 'Suppression impossible'),
    });
  }

  private ok(m: string) { this.message = m; this.error = ''; setTimeout(() => (this.message = ''), 4000); }
  private fail(m: string) { this.error = m; this.message = ''; }
}
