// Étudiant 1 : sécurité côté Angular (le serveur vérifie toujours les droits, règle 12).
// roleGuard('restaurateur', 'admin') -> CanActivateFn; redirects to /login when not allowed.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from '../services/auth.service';

export const roleGuard = (...roles: Role[]): CanActivateFn => (_route, state) => {
  const user = inject(AuthService).currentUser();
  if (user && roles.includes(user.role)) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
