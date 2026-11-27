import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';

// Pages client (Étudiants 2 et 4)
import { HomeComponent } from './pages/home/home.component';
import { RestaurantsComponent } from './pages/restaurants/restaurants.component';
import { RestaurantDetailsComponent } from './pages/restaurant-details/restaurant-details.component';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { MyOrders } from './pages/my-orders/my-orders';

// Comptes (Étudiant 1)
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ProfileComponent } from './pages/profile/profile.component';

// Espace restaurateur (Étudiants 3 et 5)
import { RestaurantDashboard } from './restaurant-dashboard/dashboard/dashboard';
import { ManageDishesComponent } from './restaurant-dashboard/manage-dishes/manage-dishes.component';
import { ManageOrders } from './restaurant-dashboard/manage-orders/manage-orders';
import { MyRestaurantComponent } from './restaurant-dashboard/my-restaurant/my-restaurant.component';

// Espace administrateur (Étudiants 1, 2 et 5)
import { AdminStatistics } from './admin-dashboard/statistics/statistics';
import { UsersComponent } from './admin-dashboard/users/users.component';
import { AdminRestaurantsComponent } from './admin-dashboard/restaurants/admin-restaurants.component';
import { AdminCategoriesComponent } from './admin-dashboard/categories/admin-categories.component';

export const routes: Routes = [
  // ----- Public -----
  { path: '', component: HomeComponent },
  { path: 'restaurants', component: RestaurantsComponent },
  { path: 'restaurants/:id', component: RestaurantDetailsComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // ----- Client -----
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout, canActivate: [roleGuard('client')] },
  { path: 'my-orders', component: MyOrders, canActivate: [roleGuard('client')] },
  { path: 'profile', component: ProfileComponent, canActivate: [roleGuard('client', 'restaurateur', 'admin')] },

  // ----- Restaurateur -----
  { path: 'restaurant-dashboard', component: RestaurantDashboard, canActivate: [roleGuard('restaurateur')] },
  { path: 'restaurant-dashboard/my-restaurant', component: MyRestaurantComponent, canActivate: [roleGuard('restaurateur')] },
  { path: 'restaurant-dashboard/manage-dishes', component: ManageDishesComponent, canActivate: [roleGuard('restaurateur', 'admin')] },
  { path: 'restaurant-dashboard/manage-orders', component: ManageOrders, canActivate: [roleGuard('restaurateur')] },

  // ----- Administrateur -----
  { path: 'admin-dashboard/statistics', component: AdminStatistics, canActivate: [roleGuard('admin')] },
  { path: 'admin-dashboard/users', component: UsersComponent, canActivate: [roleGuard('admin')] },
  { path: 'admin-dashboard/restaurants', component: AdminRestaurantsComponent, canActivate: [roleGuard('admin')] },
  { path: 'admin-dashboard/categories', component: AdminCategoriesComponent, canActivate: [roleGuard('admin')] },
  { path: 'admin-dashboard', redirectTo: 'admin-dashboard/statistics', pathMatch: 'full' },

  { path: '**', redirectTo: '' },
];
