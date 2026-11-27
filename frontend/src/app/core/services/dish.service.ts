// OWNER: Student 3 — HTTP client for /api/dishes.
// The JWT header is added by Student 1's auth interceptor; this service never touches the token.
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoryRef, Dish, DishPage, DishPayload, DishQuery, MenuSection } from '../models/dish.model';

@Injectable({ providedIn: 'root' })
export class DishService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/dishes`;

  list(query: DishQuery = {}): Observable<DishPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') params = params.set(key, String(value));
    }
    return this.http.get<DishPage>(this.url, { params });
  }

  /** All dishes of a restaurant grouped by category (menu order = category name order from the API). */
  menu(restaurantId: string): Observable<MenuSection[]> {
    return this.list({ restaurant: restaurantId, limit: 100 }).pipe(map((page) => DishService.groupByCategory(page.data)));
  }

  getById(id: string): Observable<Dish> {
    return this.http.get<Dish>(`${this.url}/${id}`);
  }

  create(payload: DishPayload, image?: File | null): Observable<Dish> {
    return this.http.post<Dish>(this.url, DishService.body(payload, image));
  }

  update(id: string, payload: DishPayload, image?: File | null): Observable<Dish> {
    return this.http.put<Dish>(`${this.url}/${id}`, DishService.body(payload, image));
  }

  setAvailability(id: string, disponible: boolean): Observable<Dish> {
    return this.http.patch<Dish>(`${this.url}/${id}/disponibilite`, { disponible });
  }

  delete(id: string): Observable<{ message: string; id: string }> {
    return this.http.delete<{ message: string; id: string }>(`${this.url}/${id}`);
  }

  /** Absolute URL for <img src>, or '' when the dish has no image. */
  static imageUrl(dish: Pick<Dish, 'image'>): string {
    if (!dish.image) return '';
    return /^https?:\/\//.test(dish.image) ? dish.image : environment.uploadsUrl + dish.image;
  }

  static categoryOf(dish: Dish): CategoryRef {
    return typeof dish.categorie === 'string' ? { _id: dish.categorie, nom: 'Autres' } : dish.categorie;
  }

  static groupByCategory(dishes: Dish[]): MenuSection[] {
    const sections = new Map<string, MenuSection>();
    for (const dish of dishes) {
      const cat = DishService.categoryOf(dish);
      if (!sections.has(cat._id)) sections.set(cat._id, { categorie: cat, plats: [] });
      sections.get(cat._id)!.plats.push(dish);
    }
    return [...sections.values()];
  }

  /** JSON when there is no file, multipart/form-data when there is one. */
  private static body(payload: DishPayload, image?: File | null): DishPayload | FormData {
    if (!image) return payload;
    const form = new FormData();
    for (const [key, value] of Object.entries(payload)) {
      if (value !== undefined && value !== null) form.append(key, String(value));
    }
    form.append('image', image);
    return form;
  }
}
