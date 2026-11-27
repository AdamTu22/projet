// Étudiant 4 : appels HTTP vers /api/orders
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface OrderItem {
  plat: string;
  nom: string;
  quantite: number;
  prixUnitaire: number;
}

// Ce qu'Angular envoie : le serveur relit les prix et calcule le total
export interface CreateOrder {
  restaurant: string;
  articles: { plat: string; quantite: number }[];
  adresseLivraison: string;
  remarque: string;
  modePaiement: string;
}

export interface Order {
  _id: string;
  client: string;
  restaurant: any; // { _id, nom } (populate)
  articles: OrderItem[];
  adresseLivraison: string;
  remarque: string;
  sousTotal: number;
  fraisLivraison: number;
  total: number;
  modePaiement: string;
  statut: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/orders`;

  createOrder(order: CreateOrder): Observable<any> {
    return this.http.post(this.apiUrl, order);
  }

  // Le client est identifié par son jeton JWT (plus d'identifiant en paramètre)
  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/my-orders`);
  }

  // Pour l'Étudiant 5 (manage-orders)
  getRestaurantOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/restaurant`);
  }

  updateStatus(id: string, statut: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, { statut });
  }
}
