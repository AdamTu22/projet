// Catégories de plats d'un restaurant (Entrées, Pizzas...), utilisées par manage-dishes (Étudiant 3).
// Les catégories de cuisine générales sont lues par RestaurantService.getCategories() (Étudiant 2).
// byRestaurant(id): Observable<{ _id, nom }[]>   GET /api/categories?restaurant=:id
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoryRef } from '../models/dish.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);

  byRestaurant(restaurantId: string): Observable<CategoryRef[]> {
    return this.http.get<CategoryRef[]>(`${environment.apiUrl}/categories`, {
      params: new HttpParams().set('restaurant', restaurantId),
    });
  }
}
