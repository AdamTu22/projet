// OWNER: Student 3. Mirrors backend/models/Dish.js (GET responses populate `categorie` with { _id, nom }).

export interface CategoryRef {
  _id: string;
  nom: string;
}

export interface Dish {
  _id: string;
  nom: string;
  description: string;
  prix: number;
  image: string; // '' | '/uploads/dishes/x.jpg' | 'https://...'
  disponible: boolean;
  categorie: CategoryRef | string;
  restaurant: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Shape of GET /api/dishes */
export interface DishPage {
  data: Dish[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface DishQuery {
  restaurant?: string;
  categorie?: string;
  disponible?: boolean;
  q?: string;
  page?: number;
  limit?: number;
}

/** Body for POST/PUT. `restaurant` only on create. */
export interface DishPayload {
  nom?: string;
  description?: string;
  prix?: number;
  disponible?: boolean;
  categorie?: string;
  restaurant?: string;
  image?: string;
}

/** A menu section: one category and its dishes (built client-side). */
export interface MenuSection {
  categorie: CategoryRef;
  plats: Dish[];
}
