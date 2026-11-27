// PROVISOIRE : écrit par l'Étudiant 3 en attendant le front de l'Étudiant 1 (non livré).
// L'Étudiant 1 peut le garder, le compléter ou le remplacer en gardant les mêmes noms.
// roleGuard('restaurateur', 'admin') -> CanActivateFn; redirects to /login when not allowed.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from '../services/auth.service';

export const roleGuard = (...roles: Role[]): CanActivateFn => (_route, state) => {
  const user = inject(AuthService).currentUser();
  if (user && roles.includes(user.role)) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
