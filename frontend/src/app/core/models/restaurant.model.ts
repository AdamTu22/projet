// Étudiant 2 : modèle Restaurant côté Angular (mêmes noms que backend/models/Restaurant.js)
export interface Category {
  _id: string;
  nom: string;
  description?: string;
  restaurant?: string | null;
}

export interface Restaurant {
  _id: string;
  nom: string;
  description?: string;
  typeCuisine: string;
  adresse: string;
  image?: string;
  horaires?: string;
  fraisLivraison: number;
  isOpen: boolean;
  statut: 'en_attente' | 'valide' | 'suspendu';
  owner?: any;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RestaurantFilters {
  search?: string;
  cuisine?: string;
  open?: boolean;
  sort?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  statut?: string;
}
