import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  template: `
    <div class="layout">
      <mat-toolbar class="navbar">
        <a routerLink="/home" class="logo">SHOWTIME</a>

        <nav class="nav-links">
          <a mat-button routerLink="/home" routerLinkActive="active">
            <mat-icon>home</mat-icon>
            Home
          </a>
          <a mat-button routerLink="/favorites" routerLinkActive="active">
            <mat-icon>favorite</mat-icon>
            Favorites
          </a>
          @if (authService.isAdmin()) {
            <a mat-button routerLink="/admin" routerLinkActive="active">
              <mat-icon>admin_panel_settings</mat-icon>
              Admin
            </a>
          }
        </nav>

        <span class="spacer"></span>

        <div class="user-menu">
          <button mat-icon-button [matMenuTriggerFor]="menu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #menu="matMenu">
            <div class="menu-header">
              <p class="user-email">{{ authService.currentUser()?.email }}</p>
              <p class="studio-name">{{ authService.studio()?.name }}</p>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              Logout
            </button>
          </mat-menu>
        </div>
      </mat-toolbar>

      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .navbar {
      background: rgba(20, 20, 20, 0.95);
      position: sticky;
      top: 0;
      z-index: 100;
      padding: 0 20px;
    }

    .logo {
      font-size: 1.8rem;
      font-weight: bold;
      color: #e50914;
      text-decoration: none;
      letter-spacing: 2px;
      margin-right: 40px;
    }

    .nav-links {
      display: flex;
      gap: 8px;
    }

    .nav-links a {
      color: #ccc;
    }

    .nav-links a.active {
      color: #fff;
    }

    .nav-links a mat-icon {
      margin-right: 4px;
    }

    .spacer {
      flex: 1;
    }

    .user-menu button {
      color: #ccc;
    }

    .menu-header {
      padding: 12px 16px;
    }

    .user-email {
      margin: 0;
      font-weight: 500;
    }

    .studio-name {
      margin: 4px 0 0 0;
      font-size: 0.85rem;
      color: #999;
    }

    .content {
      flex: 1;
    }
  `]
})
export class LayoutComponent {
  authService = inject(AuthService);

  logout(): void {
    this.authService.logout();
  }
}
