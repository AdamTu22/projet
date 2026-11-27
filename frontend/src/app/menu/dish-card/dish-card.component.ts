// OWNER: Student 3 — one dish in the customer menu. Unavailable dishes are greyed out and cannot be added.
import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { Dish } from '../../core/models/dish.model';
import { DishService } from '../../core/services/dish.service';

@Component({
  selector: 'app-dish-card',
  imports: [DecimalPipe],
  templateUrl: './dish-card.component.html',
  styleUrl: './dish-card.component.css',
})
export class DishCardComponent {
  readonly dish = input.required<Dish>();
  readonly add = output<Dish>();
  readonly imageUrl = computed(() => DishService.imageUrl(this.dish()));
}
