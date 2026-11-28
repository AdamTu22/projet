// Étudiant 2 : barre de navigation (branchée sur AuthService et sur le panier à l'intégration)
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  styles: [`
    .fe-navbar {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%) !important;
      padding: .9rem 0;
      box-shadow: 0 2px 20px rgba(0,0,0,.3);
    }
    .navbar-brand {
      font-family: 'Poppins', sans-serif;
      font-size: 1.4rem;
      font-weight: 800;
      color: #fff !important;
      letter-spacing: -.3px;
    }
    .navbar-brand span { color: #FF6B2B; }
    .nav-link {
      font-weight: 600;
      font-size: .9rem;
      letter-spacing: .3px;
      color: rgba(255,255,255,.85) !important;
      padding: .4rem .9rem !important;
      border-radius: 8px;
      transition: all .2s;
    }
    .nav-link:hover, .nav-link.active {
      color: #fff !important;
      background: rgba(255,107,43,.18);
    }
    .cart-badge {
      background: #FF6B2B;
      color: #fff;
      border-radius: 20px;
      padding: 2px 8px;
      font-size: .75rem;
      font-weight: 700;
      margin-left: 2px;
    }
    .btn-nav-login {
      background: rgba(255,255,255,.12);
      border: 1.5px solid rgba(255,255,255,.25);
      color: #fff !important;
      border-radius: 10px;
      padding: .3rem .9rem;
      font-weight: 600;
      font-size: .88rem;
      transition: all .2s;
    }
    .btn-nav-login:hover {
      background: rgba(255,255,255,.22);
      border-color: rgba(255,255,255,.45);
    }
    .btn-nav-register {
      background: #FF6B2B;
      border: 1.5px solid #FF6B2B;
      color: #fff !important;
      border-radius: 10px;
      padding: .3rem .9rem;
      font-weight: 600;
      font-size: .88rem;
      transition: all .2s;
    }
    .btn-nav-register:hover {
      background: #e55a1a;
      border-color: #e55a1a;
    }
    .navbar-toggler { border-color: rgba(255,255,255,.3); }
  `],
  template: `
    <nav class="navbar navbar-expand-lg fe-navbar">
      <div class="container">
        <!-- Brand -->
        <a class="navbar-brand" routerLink="/">
          🍔 Food<span>Express</span>
        </a>

        <!-- Toggler -->
        <button class="navbar-toggler" type="button" (click)="collapsed = !collapsed">
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Links -->
        <div class="collapse navbar-collapse" [class.show]="!collapsed">
          <ul class="navbar-nav me-auto gap-1">
            <li class="nav-item">
              <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">🏠 Accueil</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/restaurants" routerLinkActive="active">🍽️ Restaurants</a>
            </li>

            <ng-container *ngIf="role === 'restaurateur'">
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">📊 Tableau de bord</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard/my-restaurant" routerLinkActive="active">🏪 Mon restaurant</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard/manage-dishes" routerLinkActive="active">🍕 Mes plats</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard/manage-orders" routerLinkActive="active">📦 Commandes</a></li>
            </ng-container>

            <ng-container *ngIf="role === 'admin'">
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/restaurants" routerLinkActive="active">🏪 Restaurants</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/categories" routerLinkActive="active">🏷️ Catégories</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/users" routerLinkActive="active">👥 Utilisateurs</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/statistics" routerLinkActive="active">📈 Statistiques</a></li>
            </ng-container>
          </ul>

          <ul class="navbar-nav align-items-center gap-2">
            <li class="nav-item" *ngIf="!role || role === 'client'">
              <a class="nav-link" routerLink="/cart" routerLinkActive="active">
                🛒 Panier <span class="cart-badge">{{ cart.count() }}</span>
              </a>
            </li>

            <ng-container *ngIf="!isLoggedIn; else logged">
              <li class="nav-item">
                <a class="btn-nav-login" routerLink="/login">Connexion</a>
              </li>
              <li class="nav-item">
                <a class="btn-nav-register" routerLink="/register">S'inscrire</a>
              </li>
            </ng-container>

            <ng-template #logged>
              <li class="nav-item" *ngIf="role === 'client'">
                <a class="nav-link" routerLink="/my-orders" routerLinkActive="active">📋 Mes commandes</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/profile" routerLinkActive="active">👤 Profil</a>
              </li>
              <li class="nav-item">
                <a class="btn-nav-login" href="#" (click)="logout($event)">Déconnexion</a>
              </li>
            </ng-template>
          </ul>
        </div>
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  collapsed = true;
  private auth = inject(AuthService);
  readonly cart = inject(CartService);
  constructor(private router: Router) {}

  get isLoggedIn(): boolean { return this.auth.isLoggedIn(); }
  get role(): string | null { return this.auth.currentUser()?.role ?? null; }

  logout(e: Event) {
    e.preventDefault();
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
