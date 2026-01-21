import { Component, inject, OnInit, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { ShowService } from '../../../core/services/show.service';
import { ReviewService } from '../../../core/services/review.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { AuthService } from '../../../core/services/auth.service';
import { Show, Review } from '../../../core/models/show.model';

@Component({
  selector: 'app-show-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  template: `
    <div class="detail-container">
      @if (loading()) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else if (show()) {
        <div class="show-header">
          <div class="show-poster">
            <div class="poster-placeholder">
              <span>🎬</span>
            </div>
          </div>
          <div class="show-info">
            <div class="type-badge" [class]="show()!.type.toLowerCase()">
              {{ show()!.type }}
            </div>
            <h1>{{ show()!.title }}</h1>
            <p class="year">{{ show()!.releaseYear }}</p>
            <p class="description">{{ show()!.description }}</p>

            <div class="stats">
              <div class="stat">
                <mat-icon>star</mat-icon>
                <span class="value">{{ show()!.averageScore | number:'1.1-1' }}</span>
                <span class="label">Rating</span>
              </div>
              <div class="stat">
                <mat-icon>rate_review</mat-icon>
                <span class="value">{{ show()!.totalReviews }}</span>
                <span class="label">Reviews</span>
              </div>
            </div>

            <div class="actions">
              <button mat-raised-button [color]="isFavorited() ? 'warn' : 'primary'"
                      (click)="toggleFavorite()">
                <mat-icon>{{ isFavorited() ? 'favorite' : 'favorite_border' }}</mat-icon>
                {{ isFavorited() ? 'Remove from Favorites' : 'Add to Favorites' }}
              </button>
              <button mat-stroked-button (click)="goBack()">
                <mat-icon>arrow_back</mat-icon>
                Back
              </button>
            </div>
          </div>
        </div>

        <!-- Media Gallery Section -->
        <mat-divider></mat-divider>

        <section class="media-section">
          <div class="media-header">
            <h2>Media Gallery</h2>
            @if (isAdmin()) {
              <div class="upload-controls">
                <input
                  type="file"
                  #fileInput
                  (change)="onFilesSelected($event)"
                  accept="image/png,image/jpeg,image/jpg"
                  multiple
                  hidden
                />
                <button mat-raised-button color="primary" (click)="fileInput.click()"
                        [disabled]="uploading()">
                  <mat-icon>cloud_upload</mat-icon>
                  {{ uploading() ? 'Uploading...' : 'Upload Images' }}
                </button>
                @if (selectedFiles().length > 0) {
                  <span class="file-count">{{ selectedFiles().length }} file(s) selected</span>
                  <button mat-raised-button color="accent" (click)="uploadFiles()"
                          [disabled]="uploading()">
                    <mat-icon>upload</mat-icon>
                    Upload
                  </button>
                }
              </div>
            }
          </div>

          @if (show()!.mediaFiles && show()!.mediaFiles.length > 0) {
            <div class="media-gallery">
              @for (mediaPath of show()!.mediaFiles; track mediaPath) {
                <div class="media-item">
                  <img [src]="getMediaUrl(mediaPath)" [alt]="show()!.title + ' media'" />
                </div>
              }
            </div>
          } @else {
            <div class="empty-media">
              <mat-icon>photo_library</mat-icon>
              <p>No media uploaded yet.</p>
              @if (isAdmin()) {
                <p class="hint">Click "Upload Images" to add photos.</p>
              }
            </div>
          }
        </section>

        <mat-divider></mat-divider>

        <section class="reviews-section">
          <h2>Reviews</h2>

          <mat-card class="review-form-card">
            <mat-card-header>
              <mat-card-title>Write a Review</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Score</mat-label>
                <mat-select [(ngModel)]="newReview.score">
                  @for (score of scores; track score) {
                    <mat-option [value]="score">{{ score }} - {{ getScoreLabel(score) }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Your Review</mat-label>
                <textarea matInput [(ngModel)]="newReview.comment" rows="4"
                          placeholder="Share your thoughts..."></textarea>
              </mat-form-field>

              <button mat-raised-button color="primary" (click)="submitReview()"
                      [disabled]="!newReview.score || !newReview.comment">
                Submit Review
              </button>
            </mat-card-content>
          </mat-card>

          <div class="reviews-list">
            @for (review of reviews(); track review.id) {
              <mat-card class="review-card">
                <mat-card-header>
                  <mat-card-title>{{ review.userName }}</mat-card-title>
                  <mat-card-subtitle>
                    <mat-icon>star</mat-icon> {{ review.score }}/5
                    • {{ review.createdAt | date:'mediumDate' }}
                  </mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <p>{{ review.comment }}</p>
                </mat-card-content>
                @if (canEditReview(review)) {
                  <mat-card-actions>
                    <button mat-button color="warn" (click)="deleteReview(review.id)">
                      <mat-icon>delete</mat-icon> Delete
                    </button>
                  </mat-card-actions>
                }
              </mat-card>
            } @empty {
              <div class="empty-reviews">
                <mat-icon>rate_review</mat-icon>
                <p>No reviews yet. Be the first to review!</p>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: [`
    .detail-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 100px;
    }

    .show-header {
      display: flex;
      gap: 40px;
      margin-bottom: 40px;
    }

    .show-poster {
      flex-shrink: 0;
    }

    .poster-placeholder {
      width: 300px;
      height: 450px;
      background: linear-gradient(45deg, #2a2a2a, #1a1a1a);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6rem;
    }

    .show-info {
      flex: 1;
    }

    .type-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      margin-bottom: 16px;
    }

    .type-badge.movie { background: #e50914; }
    .type-badge.anime { background: #9b59b6; }
    .type-badge.series { background: #3498db; }

    .show-info h1 {
      font-size: 2.5rem;
      margin: 0 0 8px 0;
    }

    .year {
      color: #999;
      font-size: 1.2rem;
      margin: 0 0 20px 0;
    }

    .description {
      color: #ccc;
      line-height: 1.8;
      margin-bottom: 30px;
    }

    .stats {
      display: flex;
      gap: 40px;
      margin-bottom: 30px;
    }

    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .stat mat-icon {
      color: #ffc107;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .stat .value {
      font-size: 1.5rem;
      font-weight: bold;
    }

    .stat .label {
      color: #999;
      font-size: 0.9rem;
    }

    .actions {
      display: flex;
      gap: 16px;
    }

    mat-divider {
      margin: 40px 0;
    }

    .reviews-section h2 {
      margin-bottom: 24px;
    }

    .review-form-card {
      background: #1a1a1a;
      margin-bottom: 30px;
      padding: 20px;
    }

    .full-width {
      width: 100%;
    }

    .reviews-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .review-card {
      background: #1a1a1a;
    }

    .review-card mat-card-subtitle {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .review-card mat-card-subtitle mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #ffc107;
    }

    .empty-reviews {
      text-align: center;
      padding: 60px;
      color: #666;
    }

    .empty-reviews mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    /* Media Gallery Section */
    .media-section {
      margin: 40px 0;
    }

    .media-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .media-header h2 {
      margin: 0;
    }

    .upload-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .file-count {
      color: #999;
      font-size: 0.9rem;
    }

    .media-gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }

    .media-item {
      aspect-ratio: 16/9;
      border-radius: 8px;
      overflow: hidden;
      background: #1a1a1a;
    }

    .media-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .media-item:hover img {
      transform: scale(1.05);
    }

    .empty-media {
      text-align: center;
      padding: 60px;
      color: #666;
      background: #1a1a1a;
      border-radius: 12px;
    }

    .empty-media mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    .empty-media .hint {
      color: #999;
      font-size: 0.9rem;
    }

    @media (max-width: 768px) {
      .show-header {
        flex-direction: column;
      }

      .poster-placeholder {
        width: 100%;
        height: 300px;
      }

      .media-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .upload-controls {
        flex-wrap: wrap;
      }
    }
  `]
})
export class ShowDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private showService = inject(ShowService);
  private reviewService = inject(ReviewService);
  private favoriteService = inject(FavoriteService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  show = signal<Show | null>(null);
  reviews = signal<Review[]>([]);
  loading = signal(true);
  isFavorited = signal(false);
  uploading = signal(false);
  selectedFiles = signal<File[]>([]);

  scores = [5, 4, 3, 2, 1];
  newReview = { score: 0, comment: '' };

  ngOnInit(): void {
    const showId = this.route.snapshot.paramMap.get('id');
    if (showId) {
      this.loadShow(showId);
      this.loadReviews(showId);
      this.checkFavorite(showId);
    }
  }

  loadShow(id: string): void {
    this.showService.getById(id).subscribe({
      next: (show) => {
        this.show.set(show);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Show not found', 'Close', { duration: 3000 });
        this.router.navigate(['/home']);
      }
    });
  }

  loadReviews(showId: string): void {
    this.reviewService.getByShow(showId).subscribe({
      next: (response) => {
        this.reviews.set(response.content);
      }
    });
  }

  checkFavorite(showId: string): void {
    this.favoriteService.isFavorited(showId).subscribe({
      next: (result) => {
        this.isFavorited.set(result);
      }
    });
  }

  toggleFavorite(): void {
    const show = this.show();
    if (!show) return;

    if (this.isFavorited()) {
      this.favoriteService.removeFavorite(show.id).subscribe({
        next: () => {
          this.isFavorited.set(false);
          this.snackBar.open('Removed from favorites', 'Close', { duration: 2000 });
        }
      });
    } else {
      this.favoriteService.addFavorite({ showId: show.id }).subscribe({
        next: () => {
          this.isFavorited.set(true);
          this.snackBar.open('Added to favorites', 'Close', { duration: 2000 });
        }
      });
    }
  }

  submitReview(): void {
    const show = this.show();
    if (!show || !this.newReview.score || !this.newReview.comment) return;

    this.reviewService.create({
      showId: show.id,
      score: this.newReview.score,
      comment: this.newReview.comment
    }).subscribe({
      next: (review) => {
        this.reviews.update(reviews => [review, ...reviews]);
        this.newReview = { score: 0, comment: '' };
        this.snackBar.open('Review submitted!', 'Close', { duration: 2000 });
        this.loadShow(show.id);
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Failed to submit review', 'Close', { duration: 3000 });
      }
    });
  }

  deleteReview(reviewId: string): void {
    this.reviewService.delete(reviewId).subscribe({
      next: () => {
        this.reviews.update(reviews => reviews.filter(r => r.id !== reviewId));
        this.snackBar.open('Review deleted', 'Close', { duration: 2000 });
        const show = this.show();
        if (show) this.loadShow(show.id);
      }
    });
  }

  canEditReview(review: Review): boolean {
    const user = this.authService.currentUser();
    return user?.userId === review.userId || this.authService.isAdmin();
  }

  getScoreLabel(score: number): string {
    if (score === 5) return 'Masterpiece';
    if (score === 4) return 'Great';
    if (score === 3) return 'Good';
    if (score === 2) return 'Fair';
    return 'Poor';
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  // Media upload methods

  /**
   * Check if current user is admin
   */
  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  /**
   * Handle file selection from input
   */
  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const files = Array.from(input.files);

      // Validate file types
      const validFiles = files.filter(file => {
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
          this.snackBar.open(`Invalid file type: ${file.name}`, 'Close', { duration: 3000 });
          return false;
        }
        return true;
      });

      this.selectedFiles.set(validFiles);
    }
  }

  /**
   * Upload selected files
   */
  uploadFiles(): void {
    const show = this.show();
    const files = this.selectedFiles();

    if (!show || files.length === 0) return;

    this.uploading.set(true);

    this.showService.uploadMedia(show.id, files).subscribe({
      next: (response) => {
        this.snackBar.open(response.message, 'Close', { duration: 3000 });

        // Update show with new media files
        this.show.update(s => s ? { ...s, mediaFiles: response.allMediaFiles } : null);

        // Clear selected files
        this.selectedFiles.set([]);
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }

        this.uploading.set(false);
      },
      error: (err) => {
        const message = err.error?.message || 'Failed to upload files';
        this.snackBar.open(message, 'Close', { duration: 3000 });
        this.uploading.set(false);
      }
    });
  }

  /**
   * Get the full URL for a media file
   */
  getMediaUrl(relativePath: string): string {
    return this.showService.getMediaUrl(relativePath);
  }
}
