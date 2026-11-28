// Étudiant 1 : gestion des utilisateurs par l'administrateur (GET /api/users, PATCH /api/users/:id/status)
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthUser } from './auth.service';

export interface UserList {
  users: AuthUser[];
  total: number;
  page: number;
  totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/users`;

  // filtres : search (nom, prénom, email, téléphone), role, isActive, page
  getUsers(filters: { search?: string; role?: string; isActive?: string; page?: number; limit?: number }): Observable<UserList> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<UserList>(this.api, { params });
  }

  setActive(id: string, isActive: boolean): Observable<{ message: string; user: AuthUser }> {
    return this.http.patch<{ message: string; user: AuthUser }>(`${this.api}/${id}/status`, { isActive });
  }
}
