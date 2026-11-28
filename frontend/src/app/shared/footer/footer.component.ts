import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  styles: [`
    footer {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: rgba(255,255,255,.75);
      padding: 48px 0 24px;
      margin-top: 60px;
      font-family: 'Nunito', sans-serif;
    }
    .brand {
      font-family: 'Poppins', sans-serif;
      font-size: 1.4rem;
      font-weight: 800;
      color: #fff;
    }
    .brand span { color: #FF6B2B; }
    .tagline { font-size: .88rem; color: rgba(255,255,255,.55); margin-top: .3rem; }
    .col-title {
      font-weight: 700; font-size: .78rem; letter-spacing: 1.4px;
      text-transform: uppercase; color: rgba(255,255,255,.45);
      margin-bottom: .9rem;
    }
    footer a {
      display: block; color: rgba(255,255,255,.7); text-decoration: none;
      font-size: .9rem; margin-bottom: .4rem; transition: color .2s;
    }
    footer a:hover { color: #FF6B2B; }
    .divider { border-color: rgba(255,255,255,.1); margin: 28px 0 20px; }
    .bottom { font-size: .82rem; color: rgba(255,255,255,.4); text-align: center; }
    .bottom span { color: #FF6B2B; }
  `],
  template: `
    <footer>
      <div class="container">
        <div class="row g-4">
          <!-- Brand -->
          <div class="col-12 col-md-4">
            <div class="brand">🍔 Food<span>Express</span></div>
            <p class="tagline">Les meilleurs restaurants de Tunis, livrés chez vous.</p>
          </div>

          <!-- Navigation -->
          <div class="col-6 col-md-2">
            <div class="col-title">Navigation</div>
            <a routerLink="/">Accueil</a>
            <a routerLink="/restaurants">Restaurants</a>
            <a routerLink="/cart">Panier</a>
            <a routerLink="/my-orders">Mes commandes</a>
          </div>

          <!-- Account -->
          <div class="col-6 col-md-2">
            <div class="col-title">Compte</div>
            <a routerLink="/login">Connexion</a>
            <a routerLink="/register">Inscription</a>
            <a routerLink="/profile">Mon profil</a>
          </div>

          <!-- Contact -->
          <div class="col-12 col-md-4">
            <div class="col-title">Contact</div>
            <a href="mailto:support@foodexpress.com">📧 support@foodexpress.com</a>
            <a href="tel:+21620000000">📞 +216 20 000 000</a>
            <a href="#">📍 Tunis, Tunisie</a>
          </div>
        </div>

        <hr class="divider" />
        <p class="bottom">© 2026 <span>FoodExpress</span> – Projet MEAN Stack. Tous droits réservés.</p>
      </div>
    </footer>
  `,
})
export class FooterComponent {}

