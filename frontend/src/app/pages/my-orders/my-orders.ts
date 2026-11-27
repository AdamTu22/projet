
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService, Order as BackendOrder } from '../../core/services/order.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css'
})
export class MyOrders implements OnInit {

  private orderService = inject(OrderService);

  orders: BackendOrder[] = [];
  loading = true;
  errorMessage = '';

  selectedStatus = 'all';

  statuses = [
    { value: 'all', label: 'Toutes' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'acceptee', label: 'Acceptées' },
    { value: 'en_preparation', label: 'En préparation' },
    { value: 'en_livraison', label: 'En livraison' },
    { value: 'livree', label: 'Livrées' },
    { value: 'annulee', label: 'Annulées' }
  ];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';

    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Impossible de recuperer les commandes.';
        this.loading = false;
        console.error(error);
      }
    });
  }

  get filteredOrders(): BackendOrder[] {
    if (this.selectedStatus === 'all') {
      return this.orders;
    }

    return this.orders.filter(
      order => order.statut === this.selectedStatus
    );
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      en_preparation: 'En préparation',
      en_livraison: 'En livraison',
      livree: 'Livrée',
      annulee: 'Annulée'
    };

    return labels[status] || status;
  }

  getProgress(status: string): number {
    const progress: { [key: string]: number } = {
      en_attente: 1,
      acceptee: 2,
      en_preparation: 3,
      en_livraison: 4,
      livree: 5,
      annulee: 0
    };

    return progress[status] ?? 0;
  }
}
