// Étudiant 2 : appels HTTP vers /api/restaurants et /api/categories
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, Paginated, Restaurant, RestaurantFilters } from '../models/restaurant.model';

export type { Restaurant } from '../models/restaurant.model';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  constructor(private http: HttpClient) {}

  private toParams(f: RestaurantFilters = {}): HttpParams {
    let params = new HttpParams();
    Object.entries(f).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== false) params = params.set(k, String(v));
    });
    return params;
  }

  getRestaurants(filters: RestaurantFilters = {}): Observable<Paginated<Restaurant>> {
    return this.http.get<Paginated<Restaurant>>(`${API}/restaurants`, { params: this.toParams(filters) });
  }

  getAllAdmin(filters: RestaurantFilters = {}): Observable<Paginated<Restaurant>> {
    return this.http.get<Paginated<Restaurant>>(`${API}/restaurants/admin/all`, { params: this.toParams(filters) });
  }

  // Restaurants du restaurateur connecté (admin : tous). Utilisé par manage-dishes (Étudiant 3).
  getMine(): Observable<Restaurant[]> {
    return this.http
      .get<Paginated<Restaurant>>(`${API}/restaurants/my`, { params: this.toParams({ limit: 50 }) })
      .pipe(map((res) => res.data));
  }

  getById(id: string): Observable<Restaurant> {
    return this.http.get<Restaurant>(`${API}/restaurants/${id}`);
  }

  create(body: Partial<Restaurant>): Observable<Restaurant> {
    return this.http.post<Restaurant>(`${API}/restaurants`, body);
  }

  update(id: string, body: Partial<Restaurant>): Observable<Restaurant> {
    return this.http.put<Restaurant>(`${API}/restaurants/${id}`, body);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API}/restaurants/${id}`);
  }

  setStatus(id: string, statut: 'valide' | 'suspendu'): Observable<Restaurant> {
    return this.http.patch<Restaurant>(`${API}/restaurants/${id}/status`, { statut });
  }

  // Catégories de cuisine générales (Pizza, Tunisien...)
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API}/categories`);
  }
}
