import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Restaurant } from '../../core/models/restaurant.model';
import { RestaurantMenuComponent } from '../../menu/restaurant-menu/restaurant-menu.component';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-restaurant-details',
  standalone: true,
  imports: [CommonModule, RouterLink, RestaurantMenuComponent],
  template: `
    <div class="container mt-4">
      <a routerLink="/restaurants" class="btn btn-link px-0">← Retour aux restaurants</a>

      <div *ngIf="loading" class="text-center my-5"><div class="spinner-border"></div></div>
      <div *ngIf="error" class="alert alert-danger">{{ error }}</div>

      <ng-container *ngIf="restaurant">
        <div class="row g-4">
          <div class="col-12 col-md-5" *ngIf="restaurant.image">
            <img [src]="restaurant.image" class="img-fluid rounded" [alt]="restaurant.nom" />
          </div>
          <div class="col">
            <h1>{{ restaurant.nom }}
              <span class="badge fs-6 align-middle" [ngClass]="restaurant.isOpen ? 'bg-success' : 'bg-secondary'">
                {{ restaurant.isOpen ? 'Ouvert' : 'Fermé' }}
              </span>
            </h1>
            <p class="text-muted">{{ restaurant.typeCuisine }}</p>
            <p>{{ restaurant.description }}</p>
            <ul class="list-unstyled">
              <li>📍 {{ restaurant.adresse }}</li>
              <li *ngIf="restaurant.horaires">🕒 {{ restaurant.horaires }}</li>
              <li>🚴 Frais de livraison : {{ restaurant.fraisLivraison || 0 | number:'1.2-2' }} DT</li>
            </ul>
          </div>
        </div>

        <hr class="my-4" />
        <!-- Menu par catégorie (Étudiant 3) -->
        <app-restaurant-menu [restaurantId]="restaurant._id" [restaurant]="restaurant" />
      </ng-container>
    </div>
  `,
})
export class RestaurantDetailsComponent implements OnInit {
  restaurant?: Restaurant;
  loading = true;
  error = '';

  constructor(private route: ActivatedRoute, private service: RestaurantService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.service.getById(id).subscribe({
      next: (r) => { this.restaurant = r; this.loading = false; },
      error: () => { this.error = 'Restaurant introuvable.'; this.loading = false; },
    });
  }
}
