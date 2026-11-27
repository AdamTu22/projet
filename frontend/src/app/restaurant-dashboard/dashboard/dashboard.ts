import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService, RestaurantStats } from '../../core/services/dashboard.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-restaurant-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class RestaurantDashboard implements OnInit {
  private api = inject(DashboardService);
  stats: RestaurantStats | null = null;
  error = '';

  ngOnInit() { this.load(); }
  load() {
    this.api.restaurantStats().subscribe({
      next: data => { this.stats = data; this.error = ''; },
      error: err => this.error = err.error?.message || 'Erreur de chargement des statistiques.'
    });
  }
  money(value: number) { return `${(value || 0).toFixed(2)} DT`; }
}
