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
  styles: [`
    /* ---- Hero ---- */
    .fe-hero {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
      padding: 90px 0 80px;
      position: relative;
      overflow: hidden;
    }
    .fe-hero::before {
      content: '';
      position: absolute; inset: 0;
      background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='28'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
    }
    .fe-hero h1 {
      font-family: 'Poppins', sans-serif;
      font-size: clamp(2rem, 5vw, 3.2rem);
      font-weight: 800;
      color: #fff;
      line-height: 1.2;
    }
    .fe-hero h1 span { color: #FF6B2B; }
    .fe-hero p.lead { color: rgba(255,255,255,.8); font-size: 1.15rem; }
    .search-bar {
      background: #fff;
      border-radius: 16px;
      padding: 6px 6px 6px 20px;
      display: flex; align-items: center; gap: 8px;
      max-width: 600px; margin: 0 auto;
      box-shadow: 0 8px 30px rgba(0,0,0,.2);
    }
    .search-bar input {
      border: none; outline: none; flex: 1;
      font-size: 1rem; font-family: 'Nunito', sans-serif;
      background: transparent;
    }
    .search-bar button {
      background: #FF6B2B; color: #fff; border: none;
      border-radius: 12px; padding: 10px 24px;
      font-weight: 700; font-family: 'Nunito', sans-serif;
      font-size: .95rem; cursor: pointer; transition: all .2s;
      white-space: nowrap;
    }
    .search-bar button:hover { background: #e55a1a; }

    /* ---- Categories ---- */
    .section-label {
      font-family: 'Poppins', sans-serif;
      font-size: .78rem; font-weight: 700; letter-spacing: 1.5px;
      text-transform: uppercase; color: #FF6B2B; margin-bottom: .4rem;
    }
    .section-title {
      font-size: 1.7rem; font-weight: 700; margin-bottom: 1.5rem;
    }
    .cat-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 8px 18px;
      background: #fff;
      border: 2px solid #eee;
      border-radius: 50px;
      font-weight: 700; font-size: .88rem;
      color: #333;
      text-decoration: none;
      transition: all .2s;
      box-shadow: 0 2px 8px rgba(0,0,0,.06);
    }
    .cat-pill:hover {
      border-color: #FF6B2B;
      color: #FF6B2B;
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(255,107,43,.18);
    }

    /* ---- Restaurant cards ---- */
    .resto-card {
      border: none;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,.08);
      transition: all .25s ease;
      background: #fff;
      height: 100%;
    }
    .resto-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 36px rgba(0,0,0,.14);
    }
    .resto-card img {
      height: 185px; object-fit: cover; width: 100%;
    }
    .resto-card-placeholder {
      height: 185px; background: linear-gradient(135deg, #f0f0f0, #e0e0e0);
      display: flex; align-items: center; justify-content: center;
      font-size: 3rem;
    }
    .resto-card .card-body { padding: 1.1rem 1.2rem; }
    .resto-card .card-title {
      font-size: 1.1rem; font-weight: 700; margin-bottom: .3rem;
    }
    .resto-card .meta { font-size: .82rem; color: #888; margin-bottom: .6rem; }
    .resto-card .footer-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: .8rem 1.2rem;
      border-top: 1px solid #f0f0f0;
    }
    .btn-menu {
      background: #FF6B2B; color: #fff; border: none;
      border-radius: 10px; padding: 7px 18px;
      font-weight: 700; font-size: .88rem;
      text-decoration: none; transition: all .2s;
    }
    .btn-menu:hover { background: #e55a1a; color: #fff; }
    .badge-open   { background: #d4edda; color: #155724; border-radius: 20px; padding: 3px 10px; font-size: .78rem; font-weight: 700; }
    .badge-closed { background: #e9ecef; color: #6c757d; border-radius: 20px; padding: 3px 10px; font-size: .78rem; font-weight: 700; }

    /* ---- CTA ---- */
    .btn-see-all {
      border: 2px solid #FF6B2B; color: #FF6B2B;
      border-radius: 12px; padding: 10px 32px;
      font-weight: 700; text-decoration: none; transition: all .2s;
    }
    .btn-see-all:hover { background: #FF6B2B; color: #fff; }

    /* ---- Features ---- */
    .feat-icon { font-size: 2.4rem; margin-bottom: .8rem; }
    .feat-card {
      background: #fff; border-radius: 16px;
      padding: 2rem 1.5rem; text-align: center;
      box-shadow: 0 4px 20px rgba(0,0,0,.07);
    }
    .feat-card h5 { font-weight: 700; margin-bottom: .4rem; }
    .feat-card p  { color: #888; font-size: .9rem; margin: 0; }
  `],
  template: `
    <!-- ═══ HERO ═══ -->
    <section class="fe-hero">
      <div class="container text-center position-relative">
        <h1>Commandez vos repas <span>préférés</span> 🍔</h1>
        <p class="lead mb-4">Les meilleurs restaurants de Tunis, livrés chez vous en un clic.</p>
        <div class="search-bar" role="search">
          <span>🔍</span>
          <input name="q" [(ngModel)]="q" placeholder="Rechercher un restaurant ou une cuisine…"
                 (keyup.enter)="search()" />
          <button type="button" (click)="search()">Rechercher</button>
        </div>
      </div>
    </section>

    <!-- ═══ CATEGORIES ═══ -->
    <section class="container mt-5">
      <p class="section-label">Explorer</p>
      <h2 class="section-title">Cuisines du monde 🌍</h2>
      <div class="d-flex flex-wrap gap-3">
        <a *ngFor="let c of categories" class="cat-pill"
           [routerLink]="['/restaurants']" [queryParams]="{ cuisine: c.nom }">
          {{ c.nom }}
        </a>
      </div>
    </section>

    <!-- ═══ FEATURED RESTAURANTS ═══ -->
    <section class="container mt-5 mb-2">
      <p class="section-label">À la une</p>
      <h2 class="section-title">Restaurants à découvrir 🍽️</h2>

      <div *ngIf="loading" class="text-center my-5">
        <div class="spinner-border" role="status">
          <span class="visually-hidden">Chargement…</span>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let r of restaurants">
          <div class="resto-card">
            <img *ngIf="r.image" [src]="r.image" [alt]="r.nom" />
            <div *ngIf="!r.image" class="resto-card-placeholder">🍽️</div>
            <div class="card-body">
              <h5 class="card-title">{{ r.nom }}</h5>
              <p class="meta">{{ r.typeCuisine }} &nbsp;·&nbsp; 🚴 {{ r.fraisLivraison }} DT livraison</p>
              <span [ngClass]="r.isOpen ? 'badge-open' : 'badge-closed'">
                {{ r.isOpen ? '✓ Ouvert' : '✗ Fermé' }}
              </span>
            </div>
            <div class="footer-row">
              <span class="text-muted" style="font-size:.82rem">🕒 {{ r.horaires || '10:00 - 23:00' }}</span>
              <a class="btn-menu" [routerLink]="['/restaurants', r._id]">Voir le menu →</a>
            </div>
          </div>
        </div>
      </div>

      <div class="text-center mt-5">
        <a class="btn-see-all" routerLink="/restaurants">Voir tous les restaurants →</a>
      </div>
    </section>

    <!-- ═══ FEATURES ═══ -->
    <section style="background:#f5f5f7; padding: 60px 0; margin-top: 60px;">
      <div class="container">
        <div class="row g-4 text-center">
          <div class="col-12 col-md-4">
            <div class="feat-card">
              <div class="feat-icon">⚡</div>
              <h5>Livraison rapide</h5>
              <p>Vos plats préférés livrés en moins de 45 minutes.</p>
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="feat-card">
              <div class="feat-icon">🏆</div>
              <h5>Top restaurants</h5>
              <p>Sélection des meilleures adresses de Tunis.</p>
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="feat-card">
              <div class="feat-icon">💳</div>
              <h5>Paiement flexible</h5>
              <p>En ligne ou à la livraison, vous choisissez.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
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
