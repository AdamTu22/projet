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
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand fw-bold" routerLink="/">🍔 FoodExpress</a>
        <button class="navbar-toggler" type="button" (click)="collapsed = !collapsed">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" [class.show]="!collapsed">
          <ul class="navbar-nav me-auto">
            <li class="nav-item"><a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Accueil</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/restaurants" routerLinkActive="active">Restaurants</a></li>
            <ng-container *ngIf="role === 'restaurateur'">
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Tableau de bord</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard/my-restaurant" routerLinkActive="active">Mon restaurant</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard/manage-dishes" routerLinkActive="active">Mes plats</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/restaurant-dashboard/manage-orders" routerLinkActive="active">Commandes</a></li>
            </ng-container>
            <ng-container *ngIf="role === 'admin'">
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/restaurants" routerLinkActive="active">Restaurants (admin)</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/categories" routerLinkActive="active">Catégories</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/users" routerLinkActive="active">Utilisateurs</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/admin-dashboard/statistics" routerLinkActive="active">Statistiques</a></li>
            </ng-container>
          </ul>
          <ul class="navbar-nav">
            <li class="nav-item" *ngIf="!role || role === 'client'">
              <a class="nav-link" routerLink="/cart" routerLinkActive="active">🛒 Panier <span class="badge bg-warning text-dark">{{ cart.count() }}</span></a>
            </li>
            <ng-container *ngIf="!isLoggedIn; else logged">
              <li class="nav-item"><a class="nav-link" routerLink="/login">Connexion</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/register">Inscription</a></li>
            </ng-container>
            <ng-template #logged>
              <li class="nav-item"><a class="nav-link" routerLink="/my-orders" *ngIf="role === 'client'">Mes commandes</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/profile">Profil</a></li>
              <li class="nav-item"><a class="nav-link" href="#" (click)="logout($event)">Déconnexion</a></li>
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
