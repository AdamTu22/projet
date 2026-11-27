import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService, CartItem } from '../../core/services/cart.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {

  private cartService = inject(CartService);

  // Lus directement dans le service : la page se met à jour à chaque changement
  get items(): CartItem[] {
    return this.cartService.getItems();
  }

  get restaurant() {
    return this.cartService.restaurant();
  }

  get subtotal(): number {
    return this.cartService.getSubtotal();
  }

  get deliveryFee(): number {
    return this.cartService.getDeliveryFee();
  }

  get total(): number {
    return this.cartService.getTotal();
  }

  updateQuantity(platId: string, quantite: number): void {
    this.cartService.updateQuantity(platId, quantite);
  }

  removeItem(platId: string): void {
    this.cartService.removeItem(platId);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }
}
