// Étudiant 4 : panier, conservé dans le localStorage pendant la navigation.
// Les noms suivent le cahier des charges (plat, nom, quantite, prixUnitaire).
// Le menu de l'Étudiant 3 appelle addItem(dish, restaurant) ; la navbar lit count().
import { Injectable, computed, signal } from '@angular/core';
import { Dish } from '../models/dish.model';

export interface CartItem {
  plat: string;
  nom: string;
  prixUnitaire: number;
  quantite: number;
}

export interface CartRestaurant {
  _id: string;
  nom: string;
  fraisLivraison: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private storageKey = 'foodexpress_cart';

  private items = signal<CartItem[]>([]);
  readonly restaurant = signal<CartRestaurant | null>(null);

  // Nombre total d'articles (badge du panier dans la navbar)
  readonly count = computed(() => this.items().reduce((n, item) => n + item.quantite, 0));

  constructor() {
    this.loadCart();
  }

  private loadCart(): void {
    const data = localStorage.getItem(this.storageKey);
    if (data) {
      const saved = JSON.parse(data);
      this.items.set(saved.items || []);
      this.restaurant.set(saved.restaurant || null);
    }
  }

  private saveCart(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify({ items: this.items(), restaurant: this.restaurant() })
    );
  }

  getItems(): CartItem[] {
    return this.items();
  }

  // Un plat indisponible ne peut pas être ajouté (règle 3, vérifiée aussi par le serveur).
  // Un panier ne contient que les plats d'un seul restaurant.
  addItem(dish: Dish, restaurant: CartRestaurant): void {
    if (!dish.disponible) return;

    if (this.restaurant() && this.restaurant()!._id !== restaurant._id) {
      this.items.set([]);
    }
    this.restaurant.set({ _id: restaurant._id, nom: restaurant.nom, fraisLivraison: restaurant.fraisLivraison });

    const existing = this.items().find((item) => item.plat === dish._id);
    if (existing) {
      this.updateQuantity(dish._id, existing.quantite + 1);
      return;
    }

    this.items.update((items) => [...items, { plat: dish._id, nom: dish.nom, prixUnitaire: dish.prix, quantite: 1 }]);
    this.saveCart();
  }

  removeItem(platId: string): void {
    this.items.update((items) => items.filter((item) => item.plat !== platId));
    if (this.items().length === 0) this.restaurant.set(null);
    this.saveCart();
  }

  updateQuantity(platId: string, quantite: number): void {
    if (quantite < 1) return;
    this.items.update((items) =>
      items.map((item) => (item.plat === platId ? { ...item, quantite } : item))
    );
    this.saveCart();
  }

  getSubtotal(): number {
    return this.items().reduce((total, item) => total + item.prixUnitaire * item.quantite, 0);
  }

  // Frais de livraison du restaurant (plus de valeur fixe)
  getDeliveryFee(): number {
    return this.items().length > 0 ? this.restaurant()?.fraisLivraison ?? 0 : 0;
  }

  // Total = SousTotal + FraisLivraison (calcul indicatif, le serveur recalcule)
  getTotal(): number {
    return this.getSubtotal() + this.getDeliveryFee();
  }

  clearCart(): void {
    this.items.set([]);
    this.restaurant.set(null);
    this.saveCart();
  }
}
