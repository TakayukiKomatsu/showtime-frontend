import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Show, ShowType, CreateShowRequest, UpdateShowRequest } from '../../core/models/show.model';

interface DialogData {
  mode: 'create' | 'edit';
  show?: Show;
}

@Component({
  selector: 'app-show-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Add New Show' : 'Edit Show' }}</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Title</mat-label>
        <input matInput [(ngModel)]="formData.title" required>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Description</mat-label>
        <textarea matInput [(ngModel)]="formData.description" rows="4" required></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Type</mat-label>
        <mat-select [(ngModel)]="formData.type" required>
          <mat-option value="MOVIE">Movie</mat-option>
          <mat-option value="ANIME">Anime</mat-option>
          <mat-option value="SERIES">Series</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Release Year</mat-label>
        <input matInput type="number" [(ngModel)]="formData.releaseYear" required>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="onSave()"
              [disabled]="!isValid()">
        {{ data.mode === 'create' ? 'Create' : 'Save' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      min-width: 400px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
  `]
})
export class ShowFormDialogComponent {
  private dialogRef = inject(MatDialogRef<ShowFormDialogComponent>);
  data = inject<DialogData>(MAT_DIALOG_DATA);

  formData: {
    title: string;
    description: string;
    type: ShowType;
    releaseYear: number;
  };

  constructor() {
    if (this.data.mode === 'edit' && this.data.show) {
      this.formData = {
        title: this.data.show.title,
        description: this.data.show.description,
        type: this.data.show.type,
        releaseYear: this.data.show.releaseYear
      };
    } else {
      this.formData = {
        title: '',
        description: '',
        type: 'MOVIE',
        releaseYear: new Date().getFullYear()
      };
    }
  }

  isValid(): boolean {
    return !!(
      this.formData.title?.trim() &&
      this.formData.description?.trim() &&
      this.formData.type &&
      this.formData.releaseYear
    );
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.isValid()) {
      this.dialogRef.close(this.formData);
    }
  }
}
