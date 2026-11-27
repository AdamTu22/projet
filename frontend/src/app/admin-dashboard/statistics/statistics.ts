import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, AdminStats } from '../../core/services/dashboard.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './statistics.html',
  styleUrl: './statistics.css'
})
export class AdminStatistics implements OnInit {
  private api = inject(DashboardService);
  stats: AdminStats | null = null;
  error = '';
  ngOnInit() { this.load(); }
  load() {
    this.api.adminStats().subscribe({
      next: data => { this.stats = data; this.error = ''; },
      error: err => this.error = err.error?.message || 'Erreur de chargement des statistiques.'
    });
  }
}
