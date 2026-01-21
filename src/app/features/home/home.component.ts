import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ShowService } from '../../core/services/show.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { Show, ShowType } from '../../core/models/show.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatPaginatorModule
  ],
  template: `
    <div class="home-container">
      <header class="hero">
        <h1>Welcome to Showtime</h1>
        <p>Discover amazing movies, anime, and series</p>
      </header>

      <section class="filters">
        <mat-chip-listbox (change)="onTypeChange($event.value)">
          <mat-chip-option [selected]="!selectedType()" value="">All</mat-chip-option>
          <mat-chip-option [selected]="selectedType() === 'MOVIE'" value="MOVIE">Movies</mat-chip-option>
          <mat-chip-option [selected]="selectedType() === 'ANIME'" value="ANIME">Anime</mat-chip-option>
          <mat-chip-option [selected]="selectedType() === 'SERIES'" value="SERIES">Series</mat-chip-option>
        </mat-chip-listbox>
      </section>

      @if (loading()) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else {
        <section class="shows-grid">
          @for (show of shows(); track show.id) {
            <mat-card class="show-card" [routerLink]="['/shows', show.id]">
              <div class="card-image">
                <div class="type-badge" [class]="show.type.toLowerCase()">
                  {{ show.type }}
                </div>
                <div class="card-overlay">
                  <button mat-icon-button (click)="toggleFavorite($event, show)">
                    <mat-icon>{{ isFavorited(show.id) ? 'favorite' : 'favorite_border' }}</mat-icon>
                  </button>
                </div>
              </div>
              <mat-card-content>
                <h3 class="show-title">{{ show.title }}</h3>
                <p class="show-year">{{ show.releaseYear }}</p>
                <div class="show-stats">
                  <span class="rating">
                    <mat-icon>star</mat-icon>
                    {{ show.averageScore | number:'1.1-1' }}
                  </span>
                  <span class="reviews">{{ show.totalReviews }} reviews</span>
                </div>
              </mat-card-content>
            </mat-card>
          } @empty {
            <div class="empty-state">
              <mat-icon>movie</mat-icon>
              <p>No shows found</p>
            </div>
          }
        </section>

        <mat-paginator
          [length]="totalElements()"
          [pageSize]="12"
          [pageSizeOptions]="[12, 24, 48]"
          (page)="onPageChange($event)">
        </mat-paginator>
      }
    </div>
  `,
  styles: [`
    .home-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .hero {
      text-align: center;
      padding: 60px 20px;
      background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
      border-radius: 12px;
      margin-bottom: 30px;
    }

    .hero h1 {
      font-size: 3rem;
      margin-bottom: 10px;
      color: #e50914;
    }

    .hero p {
      font-size: 1.2rem;
      color: #999;
    }

    .filters {
      margin-bottom: 30px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px;
    }

    .shows-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 24px;
      margin-bottom: 30px;
    }

    .show-card {
      cursor: pointer;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      background: #1a1a1a;
      border-radius: 8px;
      overflow: hidden;
    }

    .show-card:hover {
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

    .show-card:hover .card-overlay {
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
      margin: 0 0 4px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .show-year {
      color: #999;
      margin: 0 0 12px 0;
    }

    .show-stats {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.9rem;
    }

    .rating {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #ffc107;
    }

    .rating mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .reviews {
      color: #999;
    }

    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px;
      color: #666;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
    }

    mat-paginator {
      background: transparent;
    }
  `]
})
export class HomeComponent implements OnInit {
  private showService = inject(ShowService);
  private favoriteService = inject(FavoriteService);

  shows = signal<Show[]>([]);
  loading = signal(true);
  selectedType = signal<ShowType | null>(null);
  totalElements = signal(0);
  currentPage = 0;
  favoriteIds = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.loadShows();
    this.loadFavorites();
  }

  loadShows(): void {
    this.loading.set(true);
    const type = this.selectedType() || undefined;
    this.showService.getAll(this.currentPage, 12, type).subscribe({
      next: (response) => {
        this.shows.set(response.content);
        this.totalElements.set(response.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  loadFavorites(): void {
    this.favoriteService.getMyFavorites(0, 100).subscribe({
      next: (response) => {
        const ids = new Set(response.content.map(f => f.showId));
        this.favoriteIds.set(ids);
      }
    });
  }

  onTypeChange(type: string): void {
    this.selectedType.set(type as ShowType || null);
    this.currentPage = 0;
    this.loadShows();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.loadShows();
  }

  isFavorited(showId: string): boolean {
    return this.favoriteIds().has(showId);
  }

  toggleFavorite(event: Event, show: Show): void {
    event.stopPropagation();
    if (this.isFavorited(show.id)) {
      this.favoriteService.removeFavorite(show.id).subscribe({
        next: () => {
          const ids = new Set(this.favoriteIds());
          ids.delete(show.id);
          this.favoriteIds.set(ids);
        }
      });
    } else {
      this.favoriteService.addFavorite({ showId: show.id }).subscribe({
        next: () => {
          const ids = new Set(this.favoriteIds());
          ids.add(show.id);
          this.favoriteIds.set(ids);
        }
      });
    }
  }
}
