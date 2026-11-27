// Étudiant 5 : statistiques et gestion des commandes du restaurateur.
// Intégration : réutilise les routes de commandes du cahier des charges (Étudiant 4)
// et les champs français (articles, quantite, prixUnitaire, statut).
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Order } from './order.service';

export interface RestaurantStats {
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  revenue: number;
  popularDishes: { name: string; quantity: number; revenue: number }[];
}
export interface AdminStats {
  clients: number;
  restaurants: number;
  totalOrders: number;
  globalRevenue: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  // Le serveur trouve lui-même les restaurants du restaurateur connecté (jeton JWT)
  restaurantStats(): Observable<RestaurantStats> {
    return this.http.get<RestaurantStats>(`${this.base}/dashboard/restaurant`);
  }

  adminStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.base}/dashboard/admin`);
  }

  restaurantOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.base}/orders/restaurant`);
  }

  updateStatus(orderId: string, statut: string) {
    return this.http.put(`${this.base}/orders/${orderId}/status`, { statut });
  }
}
