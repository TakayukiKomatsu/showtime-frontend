import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ShowService } from '../../core/services/show.service';
import { Show, ShowType, CreateShowRequest, UpdateShowRequest } from '../../core/models/show.model';
import { ShowFormDialogComponent } from './show-form-dialog.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatPaginatorModule
  ],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <h1>Admin Dashboard</h1>
        <button mat-raised-button color="primary" (click)="openCreateDialog()">
          <mat-icon>add</mat-icon>
          Add Show
        </button>
      </header>

      @if (loading()) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else {
        <mat-card class="table-card">
          <table mat-table [dataSource]="shows()" class="shows-table">
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef>Title</th>
              <td mat-cell *matCellDef="let show">{{ show.title }}</td>
            </ng-container>

            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef>Type</th>
              <td mat-cell *matCellDef="let show">
                <span class="type-badge" [class]="show.type.toLowerCase()">
                  {{ show.type }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="releaseYear">
              <th mat-header-cell *matHeaderCellDef>Year</th>
              <td mat-cell *matCellDef="let show">{{ show.releaseYear }}</td>
            </ng-container>

            <ng-container matColumnDef="averageScore">
              <th mat-header-cell *matHeaderCellDef>Score</th>
              <td mat-cell *matCellDef="let show">
                <span class="score">
                  <mat-icon>star</mat-icon>
                  {{ show.averageScore | number:'1.1-1' }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="totalReviews">
              <th mat-header-cell *matHeaderCellDef>Reviews</th>
              <td mat-cell *matCellDef="let show">{{ show.totalReviews }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let show">
                <button mat-icon-button color="primary" (click)="openEditDialog(show)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="deleteShow(show)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <mat-paginator
            [length]="totalElements()"
            [pageSize]="10"
            [pageSizeOptions]="[10, 25, 50]"
            (page)="onPageChange($event)">
          </mat-paginator>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .admin-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .admin-header h1 {
      margin: 0;
      color: #e50914;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px;
    }

    .table-card {
      background: #1a1a1a;
      overflow: hidden;
    }

    .shows-table {
      width: 100%;
      background: transparent;
    }

    th.mat-header-cell {
      color: #999;
      font-weight: bold;
    }

    td.mat-cell {
      color: #fff;
    }

    .type-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: bold;
    }

    .type-badge.movie { background: #e50914; }
    .type-badge.anime { background: #9b59b6; }
    .type-badge.series { background: #3498db; }

    .score {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .score mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #ffc107;
    }

    mat-paginator {
      background: transparent;
    }
  `]
})
export class AdminComponent implements OnInit {
  private showService = inject(ShowService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  shows = signal<Show[]>([]);
  loading = signal(true);
  totalElements = signal(0);
  currentPage = 0;

  displayedColumns = ['title', 'type', 'releaseYear', 'averageScore', 'totalReviews', 'actions'];

  ngOnInit(): void {
    this.loadShows();
  }

  loadShows(): void {
    this.loading.set(true);
    this.showService.getAll(this.currentPage, 10).subscribe({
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

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.loadShows();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ShowFormDialogComponent, {
      width: '500px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe((result: CreateShowRequest | undefined) => {
      if (result) {
        this.showService.create(result).subscribe({
          next: () => {
            this.snackBar.open('Show created successfully', 'Close', { duration: 2000 });
            this.loadShows();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Failed to create show', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  openEditDialog(show: Show): void {
    const dialogRef = this.dialog.open(ShowFormDialogComponent, {
      width: '500px',
      data: { mode: 'edit', show }
    });

    dialogRef.afterClosed().subscribe((result: UpdateShowRequest | undefined) => {
      if (result) {
        this.showService.update(show.id, result).subscribe({
          next: () => {
            this.snackBar.open('Show updated successfully', 'Close', { duration: 2000 });
            this.loadShows();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Failed to update show', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  deleteShow(show: Show): void {
    if (confirm(`Are you sure you want to delete "${show.title}"?`)) {
      this.showService.delete(show.id).subscribe({
        next: () => {
          this.snackBar.open('Show deleted', 'Close', { duration: 2000 });
          this.loadShows();
        },
        error: (err) => {
          this.snackBar.open(err.error?.message || 'Failed to delete show', 'Close', { duration: 3000 });
        }
      });
    }
  }
}
