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
  styles: [`
    .page-header {
      background: linear-gradient(135deg, #1a1a2e, #0f3460);
      padding: 50px 0 40px;
      color: #fff;
      margin-bottom: 2rem;
    }
    .page-header h1 { font-weight: 800; font-size: 2.2rem; margin: 0; }
    .page-header p  { color: rgba(255,255,255,.75); margin: .4rem 0 0; }

    .filter-card {
      background: #fff;
      border-radius: 16px;
      padding: 1.4rem 1.6rem;
      box-shadow: 0 4px 20px rgba(0,0,0,.07);
      margin-bottom: 2rem;
    }

    .resto-card {
      border: none; border-radius: 16px; overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,.08);
      transition: all .25s; background: #fff; height: 100%;
    }
    .resto-card:hover { transform: translateY(-6px); box-shadow: 0 12px 36px rgba(0,0,0,.14); }
    .resto-card img { height: 185px; object-fit: cover; width: 100%; }
    .card-placeholder { height: 185px; background: linear-gradient(135deg,#f0f0f0,#e0e0e0); display:flex;align-items:center;justify-content:center;font-size:3rem; }
    .card-body { padding: 1.1rem 1.2rem; }
    .card-title  { font-size: 1.1rem; font-weight: 700; margin-bottom: .3rem; }
    .meta        { font-size: .82rem; color: #888; margin-bottom: .6rem; }
    .desc        { font-size: .88rem; color: #555; margin-bottom: .6rem; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .footer-row  { display:flex;align-items:center;justify-content:space-between;padding:.8rem 1.2rem;border-top:1px solid #f0f0f0; }
    .btn-menu { background:#FF6B2B;color:#fff;border:none;border-radius:10px;padding:7px 18px;font-weight:700;font-size:.88rem;text-decoration:none;transition:all .2s; }
    .btn-menu:hover { background:#e55a1a;color:#fff; }
    .badge-open   { background:#d4edda;color:#155724;border-radius:20px;padding:3px 10px;font-size:.78rem;font-weight:700; }
    .badge-closed { background:#e9ecef;color:#6c757d;border-radius:20px;padding:3px 10px;font-size:.78rem;font-weight:700; }

    .pager-btn {
      border: 2px solid #FF6B2B; color: #FF6B2B;
      border-radius: 10px; padding: 7px 20px;
      background: transparent; font-weight: 700; cursor: pointer;
      transition: all .2s;
    }
    .pager-btn:hover:not(:disabled) { background: #FF6B2B; color: #fff; }
    .pager-btn:disabled { opacity: .4; cursor: default; }
    .page-info { font-weight: 600; color: #555; }
  `],
  template: `
    <!-- Page Header -->
    <div class="page-header">
      <div class="container">
        <h1>🍽️ Tous les restaurants</h1>
        <p>Découvrez les meilleures adresses près de chez vous</p>
      </div>
    </div>

    <div class="container">
      <!-- Filters -->
      <div class="filter-card">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-md-4">
            <label class="form-label fw-600 small mb-1">🔍 Recherche</label>
            <input class="form-control" name="search" [(ngModel)]="filters.search"
                   placeholder="Nom du restaurant…" (keyup.enter)="filters.page=1; load()" />
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label fw-600 small mb-1">🍽️ Cuisine</label>
            <select class="form-select" name="cuisine" [(ngModel)]="filters.cuisine" (change)="filters.page=1; load()">
              <option value="">Toutes</option>
              <option *ngFor="let c of categories" [value]="c.nom">{{ c.nom }}</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label fw-600 small mb-1">🔃 Tri</label>
            <select class="form-select" name="sort" [(ngModel)]="filters.sort" (change)="load()">
              <option value="asc">A → Z</option>
              <option value="desc">Z → A</option>
            </select>
          </div>
          <div class="col-6 col-md-2 d-flex align-items-end pb-1">
            <div class="form-check">
              <input class="form-check-input" type="checkbox" id="open" name="open"
                     [(ngModel)]="filters.open" (change)="filters.page=1; load()" />
              <label class="form-check-label fw-600" for="open">Ouverts seulement</label>
            </div>
          </div>
          <div class="col-auto">
            <button class="btn btn-primary" type="button" (click)="filters.page=1; load()">Rechercher</button>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="text-center my-5">
        <div class="spinner-border" role="status"><span class="visually-hidden">Chargement…</span></div>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading && !restaurants.length" class="text-center py-5">
        <div style="font-size:4rem">😔</div>
        <h4 class="mt-2">Aucun restaurant trouvé</h4>
        <p class="text-muted">Modifiez vos filtres pour voir plus de résultats.</p>
      </div>

      <!-- Cards -->
      <div class="row g-4">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let r of restaurants">
          <div class="resto-card">
            <img *ngIf="r.image" [src]="r.image" [alt]="r.nom" />
            <div *ngIf="!r.image" class="card-placeholder">🍽️</div>
            <div class="card-body">
              <h5 class="card-title">{{ r.nom }}</h5>
              <p class="meta">{{ r.typeCuisine }} &nbsp;·&nbsp; 📍 {{ r.adresse }}</p>
              <p class="desc">{{ r.description }}</p>
              <div class="d-flex align-items-center gap-2">
                <span [ngClass]="r.isOpen ? 'badge-open' : 'badge-closed'">{{ r.isOpen ? '✓ Ouvert' : '✗ Fermé' }}</span>
                <span class="text-muted" style="font-size:.8rem">🚴 {{ r.fraisLivraison }} DT</span>
              </div>
            </div>
            <div class="footer-row">
              <span class="text-muted" style="font-size:.8rem">🕒 {{ r.horaires }}</span>
              <a class="btn-menu" [routerLink]="['/restaurants', r._id]">Voir le menu →</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <nav *ngIf="totalPages > 1" class="mt-5 d-flex justify-content-center align-items-center gap-3">
        <button class="pager-btn" [disabled]="filters.page === 1" (click)="goTo(filters.page! - 1)">← Précédent</button>
        <span class="page-info">Page {{ filters.page }} / {{ totalPages }}</span>
        <button class="pager-btn" [disabled]="filters.page === totalPages" (click)="goTo(filters.page! + 1)">Suivant →</button>
      </nav>

      <div style="height:40px"></div>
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
