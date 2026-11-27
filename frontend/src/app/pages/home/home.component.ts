import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Category, Restaurant } from '../../core/models/restaurant.model';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="bg-light py-5 text-center">
      <div class="container">
        <h1 class="display-5 fw-bold">Commandez vos repas préférés</h1>
        <p class="lead">Les meilleurs restaurants, livrés chez vous.</p>
        <form class="row g-2 justify-content-center" (ngSubmit)="search()">
          <div class="col-12 col-md-6">
            <input class="form-control form-control-lg" name="q" [(ngModel)]="q" placeholder="Rechercher un restaurant…" />
          </div>
          <div class="col-auto">
            <button class="btn btn-warning btn-lg" type="submit">Rechercher</button>
          </div>
        </form>
      </div>
    </section>

    <div class="container mt-4">
      <h4>Catégories</h4>
      <div class="d-flex flex-wrap gap-2 mb-4">
        <a *ngFor="let c of categories" class="btn btn-outline-secondary btn-sm"
           [routerLink]="['/restaurants']" [queryParams]="{ cuisine: c.nom }">{{ c.nom }}</a>
      </div>

      <h4>Restaurants à découvrir</h4>
      <div *ngIf="loading" class="text-center my-4"><div class="spinner-border"></div></div>
      <div class="row g-3">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let r of restaurants">
          <div class="card h-100 shadow-sm">
            <img *ngIf="r.image" [src]="r.image" class="card-img-top" style="height:180px;object-fit:cover" [alt]="r.nom" />
            <div class="card-body">
              <h5 class="card-title">{{ r.nom }}</h5>
              <p class="card-text text-muted mb-1">{{ r.typeCuisine }} · Livraison {{ r.fraisLivraison }} DT</p>
              <span class="badge" [ngClass]="r.isOpen ? 'bg-success' : 'bg-secondary'">{{ r.isOpen ? 'Ouvert' : 'Fermé' }}</span>
            </div>
            <div class="card-footer bg-white border-0">
              <a class="btn btn-primary btn-sm" [routerLink]="['/restaurants', r._id]">Voir le menu</a>
            </div>
          </div>
        </div>
      </div>
      <div class="text-center mt-4">
        <a class="btn btn-outline-dark" routerLink="/restaurants">Voir tous les restaurants</a>
      </div>
    </div>
  `,
})
export class HomeComponent implements OnInit {
  q = '';
  loading = true;
  restaurants: Restaurant[] = [];
  categories: Category[] = [];

  constructor(private service: RestaurantService, private router: Router) {}

  ngOnInit() {
    this.service.getRestaurants({ limit: 6 }).subscribe({
      next: (res) => { this.restaurants = res.data; this.loading = false; },
      error: () => (this.loading = false),
    });
    this.service.getCategories().subscribe((c) => (this.categories = c));
  }

  search() {
    this.router.navigate(['/restaurants'], { queryParams: { search: this.q || null } });
  }
}
