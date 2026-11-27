// OWNER: Student 3 — the customer-facing menu of one restaurant, grouped by category.
// Embeddable: Student 2 drops <app-restaurant-menu [restaurantId]="id" [restaurant]="restaurant" />
// into the restaurant-details page. "Ajouter" calls Student 4's CartService.addItem().
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Dish, MenuSection } from '../../core/models/dish.model';
import { CartRestaurant, CartService } from '../../core/services/cart.service';
import { DishService } from '../../core/services/dish.service';
import { RestaurantService } from '../../core/services/restaurant.service';
import { DishCardComponent } from '../dish-card/dish-card.component';

@Component({
  selector: 'app-restaurant-menu',
  imports: [FormsModule, DishCardComponent],
  templateUrl: './restaurant-menu.component.html',
  styleUrl: './restaurant-menu.component.css',
})
export class RestaurantMenuComponent {
  private dishService = inject(DishService);
  private restaurantService = inject(RestaurantService);
  private cart = inject(CartService);

  readonly restaurantId = input.required<string>();
  /** Optional: pass it if the parent already loaded the restaurant (avoids a second request). */
  readonly restaurant = input<CartRestaurant | null>(null);

  readonly sections = signal<MenuSection[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly toast = signal<string | null>(null);

  readonly search = signal('');
  readonly onlyAvailable = signal(false);
  readonly activeCategory = signal<string>('all');

  private loadedRestaurant = signal<CartRestaurant | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  readonly visibleSections = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.sections()
      .filter((s) => this.activeCategory() === 'all' || s.categorie._id === this.activeCategory())
      .map((s) => ({
        ...s,
        plats: s.plats.filter(
          (d) =>
            (!this.onlyAvailable() || d.disponible) &&
            (!term || d.nom.toLowerCase().includes(term) || (d.description ?? '').toLowerCase().includes(term))
        ),
      }))
      .filter((s) => s.plats.length > 0);
  });

  constructor() {
    effect(() => {
      const id = this.restaurantId();
      untracked(() => this.load(id));
    });
  }

  load(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.activeCategory.set('all');
    this.dishService.menu(id).subscribe({
      next: (sections) => {
        this.sections.set(sections);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Impossible de charger le menu.');
        this.loading.set(false);
      },
    });
    if (!this.restaurant()) {
      this.restaurantService.getById(id).subscribe({ next: (r) => this.loadedRestaurant.set(r), error: () => {} });
    }
  }

  addToCart(dish: Dish): void {
    const restaurant = this.restaurant() ?? this.loadedRestaurant();
    if (!dish.disponible || !restaurant) return;
    this.cart.addItem(dish, restaurant);
    this.showToast(`${dish.nom} ajouté au panier`);
  }

  private showToast(message: string): void {
    this.toast.set(message);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2500);
  }
}
