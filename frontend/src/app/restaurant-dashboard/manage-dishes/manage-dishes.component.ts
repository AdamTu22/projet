// OWNER: Student 3 — restaurateur page to add / edit / delete dishes, change price, availability and category.
// Route (in Student 5's app.routes.ts): restaurant-dashboard/manage-dishes, guarded by roleGuard('restaurateur','admin').
import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CategoryRef, Dish, DishPayload } from '../../core/models/dish.model';
import { CategoryService } from '../../core/services/category.service';
import { DishService } from '../../core/services/dish.service';
import { Restaurant, RestaurantService } from '../../core/services/restaurant.service';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-manage-dishes',
  imports: [ReactiveFormsModule, DecimalPipe, RouterLink],
  templateUrl: './manage-dishes.component.html',
  styleUrl: './manage-dishes.component.css',
})
export class ManageDishesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dishService = inject(DishService);
  private restaurantService = inject(RestaurantService);
  private categoryService = inject(CategoryService);

  readonly imageUrl = DishService.imageUrl;
  readonly categoryOf = DishService.categoryOf;

  readonly restaurants = signal<Restaurant[]>([]);
  readonly restaurantId = signal<string | null>(null);
  readonly categories = signal<CategoryRef[]>([]);
  readonly dishes = signal<Dish[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);
  readonly busyIds = signal<Set<string>>(new Set());

  readonly filterCategory = signal('all');
  readonly filterText = signal('');

  // Form panel state
  readonly formOpen = signal(false);
  readonly editing = signal<Dish | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly imageFile = signal<File | null>(null);
  readonly imagePreview = signal<string>('');

  readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(1000)]],
    prix: [null as number | null, [Validators.required, Validators.min(0)]],
    categorie: ['', [Validators.required]],
    disponible: [true],
  });

  readonly filteredDishes = computed(() => {
    const term = this.filterText().trim().toLowerCase();
    return this.dishes().filter(
      (d) =>
        (this.filterCategory() === 'all' || this.categoryOf(d)._id === this.filterCategory()) &&
        (!term || d.nom.toLowerCase().includes(term))
    );
  });

  readonly stats = computed(() => {
    const all = this.dishes();
    return { total: all.length, disponibles: all.filter((d) => d.disponible).length };
  });

  ngOnInit(): void {
    this.restaurantService.getMine().subscribe({
      next: (list) => {
        this.restaurants.set(list);
        if (list.length) this.selectRestaurant(list[0]._id);
        else this.loading.set(false);
      },
      error: (err) => this.fail(err, 'Impossible de charger vos restaurants.'),
    });
  }

  selectRestaurant(id: string): void {
    this.restaurantId.set(id);
    this.filterCategory.set('all');
    this.closeForm();
    this.loading.set(true);
    this.error.set(null);
    this.categoryService.byRestaurant(id).subscribe({
      next: (cats) => this.categories.set(cats),
      error: (err) => this.fail(err, 'Impossible de charger les catégories.'),
    });
    this.reloadDishes();
  }

  reloadDishes(): void {
    const id = this.restaurantId();
    if (!id) return;
    this.dishService.list({ restaurant: id, limit: 100 }).subscribe({
      next: (page) => {
        this.dishes.set(page.data);
        this.loading.set(false);
      },
      error: (err) => this.fail(err, 'Impossible de charger les plats.'),
    });
  }

  // ---------- form ----------

  openCreate(): void {
    this.editing.set(null);
    this.form.reset({ nom: '', description: '', prix: null, categorie: this.categories()[0]?._id ?? '', disponible: true });
    this.resetImage('');
    this.formError.set(null);
    this.formOpen.set(true);
  }

  openEdit(dish: Dish): void {
    this.editing.set(dish);
    this.form.reset({
      nom: dish.nom,
      description: dish.description ?? '',
      prix: dish.prix,
      categorie: this.categoryOf(dish)._id,
      disponible: dish.disponible,
    });
    this.resetImage(this.imageUrl(dish));
    this.formError.set(null);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editing.set(null);
    this.resetImage('');
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.formError.set(null);
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      this.formError.set('Format non supporté : choisissez une image JPEG, PNG ou WebP.');
      input.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      this.formError.set('Image trop volumineuse (2 Mo maximum).');
      input.value = '';
      return;
    }
    this.resetImage(URL.createObjectURL(file));
    this.imageFile.set(file);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const payload: DishPayload = {
      nom: value.nom.trim(),
      description: value.description.trim(),
      prix: Number(value.prix),
      categorie: value.categorie,
      disponible: value.disponible,
    };
    const editing = this.editing();
    if (!editing) payload.restaurant = this.restaurantId()!;

    this.saving.set(true);
    this.formError.set(null);
    const request$ = editing
      ? this.dishService.update(editing._id, payload, this.imageFile())
      : this.dishService.create(payload, this.imageFile());

    request$.subscribe({
      next: (dish) => {
        this.dishes.update((list) =>
          editing ? list.map((d) => (d._id === dish._id ? dish : d)) : [...list, dish].sort((a, b) => a.nom.localeCompare(b.nom))
        );
        this.saving.set(false);
        this.closeForm();
        this.flash(editing ? `« ${dish.nom} » mis à jour.` : `« ${dish.nom} » ajouté au menu.`);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(err.error?.message ?? 'Enregistrement impossible.');
      },
    });
  }

  // ---------- row actions ----------

  toggleAvailability(dish: Dish): void {
    this.setBusy(dish._id, true);
    this.dishService.setAvailability(dish._id, !dish.disponible).subscribe({
      next: (updated) => {
        this.dishes.update((list) => list.map((d) => (d._id === updated._id ? updated : d)));
        this.setBusy(dish._id, false);
      },
      error: (err) => {
        this.setBusy(dish._id, false);
        this.fail(err, 'Modification impossible.');
      },
    });
  }

  remove(dish: Dish): void {
    if (!confirm(`Supprimer « ${dish.nom} » du menu ? Cette action est définitive.`)) return;
    this.setBusy(dish._id, true);
    this.dishService.delete(dish._id).subscribe({
      next: () => {
        this.dishes.update((list) => list.filter((d) => d._id !== dish._id));
        if (this.editing()?._id === dish._id) this.closeForm();
        this.flash(`« ${dish.nom} » supprimé.`);
      },
      error: (err) => {
        this.setBusy(dish._id, false);
        this.fail(err, 'Suppression impossible.');
      },
    });
  }

  isBusy(id: string): boolean {
    return this.busyIds().has(id);
  }

  invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  // ---------- helpers ----------

  private setBusy(id: string, busy: boolean): void {
    this.busyIds.update((s) => {
      const next = new Set(s);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  private resetImage(preview: string): void {
    const old = this.imagePreview();
    if (old.startsWith('blob:')) URL.revokeObjectURL(old);
    this.imagePreview.set(preview);
    this.imageFile.set(null);
  }

  private flash(message: string): void {
    this.success.set(message);
    setTimeout(() => this.success.set(null), 3000);
  }

  private fail(err: HttpErrorResponse, fallback: string): void {
    this.error.set(err.error?.message ?? fallback);
    this.loading.set(false);
  }
}
