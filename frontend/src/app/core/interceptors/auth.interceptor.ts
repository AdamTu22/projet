// Étudiant 1 : sécurité côté Angular (le serveur vérifie toujours les droits, règle 12).
// Adds "Authorization: Bearer <token>" to every API request when logged in.
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
