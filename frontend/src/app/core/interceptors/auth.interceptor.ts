// PROVISOIRE : écrit par l'Étudiant 3 en attendant le front de l'Étudiant 1 (non livré).
// L'Étudiant 1 peut le garder, le compléter ou le remplacer en gardant les mêmes noms.
// Adds "Authorization: Bearer <token>" to every API request when logged in.
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
