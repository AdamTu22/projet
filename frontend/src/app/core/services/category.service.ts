// Catégories (collection "categories") :
// - catégories de plats d'un restaurant (Entrées, Pizzas...) : restaurateur (manage-dishes, my-restaurant)
// - catégories de cuisine générales (Pizza, Tunisien...) : admin (admin-dashboard/categories)
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoryRef } from '../models/dish.model';
import { Category } from '../models/restaurant.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/categories`;

  // GET /api/categories?restaurant=:id
  byRestaurant(restaurantId: string): Observable<CategoryRef[]> {
    return this.http.get<CategoryRef[]>(this.api, { params: new HttpParams().set('restaurant', restaurantId) });
  }

  // GET /api/categories : catégories de cuisine générales
  general(): Observable<Category[]> {
    return this.http.get<Category[]>(this.api);
  }

  // restaurant vide = catégorie de cuisine générale (admin)
  create(data: { nom: string; description?: string; restaurant?: string | null }): Observable<Category> {
    return this.http.post<Category>(this.api, data);
  }

  update(id: string, data: { nom: string; description?: string }): Observable<Category> {
    return this.http.put<Category>(`${this.api}/${id}`, data);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }
}
