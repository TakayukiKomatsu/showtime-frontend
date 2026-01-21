import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FavoriteService } from '../../core/services/favorite.service';
import { Favorite } from '../../core/models/show.model';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatSnackBarModule
  ],
  template: `
    <div class="favorites-container">
      <header class="page-header">
        <h1>
          <mat-icon>favorite</mat-icon>
          My Favorites
        </h1>
      </header>

      @if (loading()) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else {
        <section class="favorites-grid">
          @for (favorite of favorites(); track favorite.id) {
            <mat-card class="favorite-card" [routerLink]="['/shows', favorite.showId]">
              <div class="card-image">
                <div class="type-badge" [class]="favorite.showType.toLowerCase()">
                  {{ favorite.showType }}
                </div>
                <div class="card-overlay">
                  <button mat-icon-button (click)="removeFavorite($event, favorite)">
                    <mat-icon>favorite</mat-icon>
                  </button>
                </div>
              </div>
              <mat-card-content>
                <h3 class="show-title">{{ favorite.showTitle }}</h3>
                <div class="show-stats">
                  <span class="rating">
                    <mat-icon>star</mat-icon>
                    {{ favorite.showAverageScore | number:'1.1-1' }}
                  </span>
                  <span class="added">Added {{ favorite.createdAt | date:'mediumDate' }}</span>
                </div>
              </mat-card-content>
            </mat-card>
          } @empty {
            <div class="empty-state">
              <mat-icon>favorite_border</mat-icon>
              <h2>No favorites yet</h2>
              <p>Start exploring shows and add them to your favorites!</p>
              <button mat-raised-button color="primary" routerLink="/home">
                Browse Shows
              </button>
            </div>
          }
        </section>

        @if (favorites().length > 0) {
          <mat-paginator
            [length]="totalElements()"
            [pageSize]="12"
            [pageSizeOptions]="[12, 24, 48]"
            (page)="onPageChange($event)">
          </mat-paginator>
        }
      }
    </div>
  `,
  styles: [`
    .favorites-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 30px;
    }

    .page-header h1 {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #e50914;
    }

    .page-header h1 mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px;
    }

    .favorites-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 24px;
      margin-bottom: 30px;
    }

    .favorite-card {
      cursor: pointer;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      background: #1a1a1a;
      border-radius: 8px;
      overflow: hidden;
    }

    .favorite-card:hover {
      transform: scale(1.05);
      box-shadow: 0 8px 25px rgba(229, 9, 20, 0.3);
    }

    .card-image {
      height: 320px;
      background: linear-gradient(45deg, #2a2a2a, #1a1a1a);
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-image::before {
      content: '🎬';
      font-size: 4rem;
      opacity: 0.3;
    }

    .type-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
    }

    .type-badge.movie { background: #e50914; }
    .type-badge.anime { background: #9b59b6; }
    .type-badge.series { background: #3498db; }

    .card-overlay {
      position: absolute;
      top: 10px;
      right: 10px;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .favorite-card:hover .card-overlay {
      opacity: 1;
    }

    .card-overlay button {
      color: #e50914;
    }

    mat-card-content {
      padding: 16px;
    }

    .show-title {
      font-size: 1.1rem;
      margin: 0 0 12px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .show-stats {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
    }

    .rating {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #ffc107;
    }

    .rating mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .added {
      color: #999;
    }

    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 80px 20px;
      color: #666;
    }

    .empty-state mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      margin-bottom: 20px;
      color: #333;
    }

    .empty-state h2 {
      margin: 0 0 10px 0;
      color: #fff;
    }

    .empty-state p {
      margin: 0 0 24px 0;
    }

    mat-paginator {
      background: transparent;
    }
  `]
})
export class FavoritesComponent implements OnInit {
  private favoriteService = inject(FavoriteService);
  private snackBar = inject(MatSnackBar);

  favorites = signal<Favorite[]>([]);
  loading = signal(true);
  totalElements = signal(0);
  currentPage = 0;

  ngOnInit(): void {
    this.loadFavorites();
  }

  loadFavorites(): void {
    this.loading.set(true);
    this.favoriteService.getMyFavorites(this.currentPage, 12).subscribe({
      next: (response) => {
        this.favorites.set(response.content);
        this.totalElements.set(response.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.loadFavorites();
  }

  removeFavorite(event: Event, favorite: Favorite): void {
    event.stopPropagation();
    this.favoriteService.removeFavorite(favorite.showId).subscribe({
      next: () => {
        this.favorites.update(favs => favs.filter(f => f.id !== favorite.id));
        this.totalElements.update(total => total - 1);
        this.snackBar.open('Removed from favorites', 'Close', { duration: 2000 });
      }
    });
  }
}
