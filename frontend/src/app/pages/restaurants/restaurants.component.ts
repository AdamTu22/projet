// Étudiant 2 : liste des restaurants avec recherche, filtres, tri et pagination (écran 2).
// NOTE INTÉGRATION : cette page manquait dans le dossier de l'Étudiant 2 (seul le modèle était présent).
// Elle a été ajoutée sur le modèle de home.component.ts ; l'Étudiant 2 doit la relire.
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Category, Restaurant, RestaurantFilters } from '../../core/models/restaurant.model';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-restaurants',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container mt-4">
      <h2>Restaurants</h2>

      <form class="row g-2 align-items-end mb-4" (ngSubmit)="filters.page = 1; load()">
        <div class="col-12 col-md-4">
          <input class="form-control" name="search" [(ngModel)]="filters.search" placeholder="Rechercher par nom…" />
        </div>
        <div class="col-6 col-md-3">
          <select class="form-select" name="cuisine" [(ngModel)]="filters.cuisine" (change)="filters.page = 1; load()">
            <option value="">Toutes les cuisines</option>
            <option *ngFor="let c of categories" [value]="c.nom">{{ c.nom }}</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select class="form-select" name="sort" [(ngModel)]="filters.sort" (change)="load()">
            <option value="asc">A → Z</option>
            <option value="desc">Z → A</option>
          </select>
        </div>
        <div class="col-6 col-md-2 form-check ms-2">
          <input class="form-check-input" type="checkbox" id="open" name="open" [(ngModel)]="filters.open" (change)="filters.page = 1; load()" />
          <label class="form-check-label" for="open">Ouverts</label>
        </div>
        <div class="col-auto">
          <button class="btn btn-warning" type="submit">Rechercher</button>
        </div>
      </form>

      <div *ngIf="loading" class="text-center my-4"><div class="spinner-border"></div></div>
      <p *ngIf="!loading && !restaurants.length" class="text-muted">Aucun restaurant trouvé.</p>

      <div class="row g-3">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let r of restaurants">
          <div class="card h-100 shadow-sm">
            <img *ngIf="r.image" [src]="r.image" class="card-img-top" style="height:180px;object-fit:cover" [alt]="r.nom" />
            <div class="card-body">
              <h5 class="card-title">{{ r.nom }}</h5>
              <p class="card-text text-muted mb-1">{{ r.typeCuisine }} · {{ r.adresse }}</p>
              <p class="card-text small mb-2">{{ r.description }}</p>
              <p class="small mb-1">🕒 {{ r.horaires }} · 🚴 {{ r.fraisLivraison }} DT</p>
              <span class="badge" [ngClass]="r.isOpen ? 'bg-success' : 'bg-secondary'">{{ r.isOpen ? 'Ouvert' : 'Fermé' }}</span>
            </div>
            <div class="card-footer bg-white border-0">
              <a class="btn btn-primary btn-sm" [routerLink]="['/restaurants', r._id]">Voir le menu</a>
            </div>
          </div>
        </div>
      </div>

      <nav *ngIf="totalPages > 1" class="mt-4 d-flex justify-content-center gap-2">
        <button class="btn btn-outline-secondary btn-sm" [disabled]="filters.page === 1" (click)="goTo(filters.page! - 1)">Précédent</button>
        <span class="align-self-center">Page {{ filters.page }} / {{ totalPages }}</span>
        <button class="btn btn-outline-secondary btn-sm" [disabled]="filters.page === totalPages" (click)="goTo(filters.page! + 1)">Suivant</button>
      </nav>
    </div>
  `,
})
export class RestaurantsComponent implements OnInit {
  restaurants: Restaurant[] = [];
  categories: Category[] = [];
  filters: RestaurantFilters = { search: '', cuisine: '', open: false, sort: 'asc', page: 1, limit: 9 };
  totalPages = 1;
  loading = true;

  constructor(private service: RestaurantService, private route: ActivatedRoute) {}

  ngOnInit() {
    // Filtres venant de la page d'accueil (?search=... ou ?cuisine=...)
    const params = this.route.snapshot.queryParamMap;
    this.filters.search = params.get('search') || '';
    this.filters.cuisine = params.get('cuisine') || '';
    this.service.getCategories().subscribe((c) => (this.categories = c));
    this.load();
  }

  load() {
    this.loading = true;
    this.service.getRestaurants(this.filters).subscribe({
      next: (res) => {
        this.restaurants = res.data;
        this.totalPages = res.totalPages || 1;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  goTo(page: number) {
    this.filters.page = page;
    this.load();
  }
}
