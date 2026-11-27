import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { Order } from '../../core/services/order.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-manage-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './manage-orders.html',
  styleUrl: './manage-orders.css'
})
export class ManageOrders implements OnInit {
  private api = inject(DashboardService);
  orders: Order[] = [];
  error = '';
  busyId = '';

  ngOnInit() { this.load(); }
  load() {
    this.api.restaurantOrders().subscribe({
      next: data => { this.orders = data; this.error = ''; },
      error: err => this.error = err.error?.message || 'Erreur de chargement.'
    });
  }
  nextStatuses(status: string): string[] {
    const transitions: Record<string,string[]> = {
      en_attente: ['acceptee','annulee'], acceptee: ['en_preparation','annulee'],
      en_preparation: ['en_livraison'], en_livraison: ['livree'],
      livree: [], annulee: []
    };
    return transitions[status] || [];
  }
  label(status: string) {
    const labels: Record<string,string> = {
      en_attente:'En attente', acceptee:'Acceptée', en_preparation:'En préparation',
      en_livraison:'En livraison', livree:'Livrée', annulee:'Annulée'
    };
    return labels[status] || status;
  }
  update(order: Order, status: string) {
    this.busyId = order._id;
    this.api.updateStatus(order._id, status).subscribe({
      next: () => { this.busyId = ''; this.load(); },
      error: err => { this.busyId = ''; this.error = err.error?.message || 'Modification impossible.'; }
    });
  }
  customerName(order: Order) {
    const c: any = order.client;
    return c ? [c.prenom, c.nom].filter(Boolean).join(' ') || c.name || c.email : 'Client';
  }
}
