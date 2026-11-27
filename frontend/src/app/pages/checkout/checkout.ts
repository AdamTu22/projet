import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService, CreateOrder } from '../../core/services/order.service';

@Component({
  // Angular 22 : OnPush par défaut. Eager = mise à jour automatique de l'affichage
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {

  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private router = inject(Router);

  adresseLivraison = '';
  remarque = '';
  modePaiement = 'livraison';

  isSubmitting = false;
  errorMessage = '';

  get items() {
    return this.cartService.getItems();
  }

  get subtotal() {
    return this.cartService.getSubtotal();
  }

  get deliveryFee() {
    return this.cartService.getDeliveryFee();
  }

  get total() {
    return this.cartService.getTotal();
  }

  placeOrder(): void {

    this.errorMessage = '';

    const restaurant = this.cartService.restaurant();

    if (this.items.length === 0 || !restaurant) {
      this.errorMessage = 'Votre panier est vide.';
      return;
    }

    if (!this.adresseLivraison.trim()) {
      this.errorMessage = 'Veuillez saisir votre adresse.';
      return;
    }

    // Le client vient du jeton JWT ; les prix et le total sont recalculés par le serveur
    const orderData: CreateOrder = {
      restaurant: restaurant._id,

      articles: this.items.map(item => ({
        plat: item.plat,
        quantite: item.quantite
      })),

      adresseLivraison: this.adresseLivraison.trim(),
      remarque: this.remarque,
      modePaiement: this.modePaiement
    };

    this.isSubmitting = true;

    this.orderService.createOrder(orderData).subscribe({

      next: () => {
        this.cartService.clearCart();
        this.isSubmitting = false;

        this.router.navigate(['/my-orders']);
      },

      error: (error) => {
        console.error('Erreur de commande :', error);

        this.errorMessage =
          error.error?.message ||
          'Erreur lors de la création de la commande.';

        this.isSubmitting = false;
      }

    });
  }
}
