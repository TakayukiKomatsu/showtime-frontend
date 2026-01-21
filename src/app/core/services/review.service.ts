import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import {
  Review,
  CreateReviewRequest,
  UpdateReviewRequest,
  PageResponse
} from '../models/show.model';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private readonly API_URL = 'http://localhost:8080/api';
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private getStudioId(): string {
    const user = this.authService.currentUser();
    if (!user?.studioId) {
      throw new Error('No studio ID found');
    }
    return user.studioId;
  }

  getByShow(showId: string, page = 0, size = 10): Observable<PageResponse<Review>> {
    const studioId = this.getStudioId();
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', 'createdAt')
      .set('sortDir', 'desc');

    return this.http.get<PageResponse<Review>>(
      `${this.API_URL}/studios/${studioId}/reviews/show/${showId}`,
      { params }
    );
  }

  getMyReviews(page = 0, size = 10): Observable<PageResponse<Review>> {
    const studioId = this.getStudioId();
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PageResponse<Review>>(
      `${this.API_URL}/studios/${studioId}/reviews/my`,
      { params }
    );
  }

  create(request: CreateReviewRequest): Observable<Review> {
    const studioId = this.getStudioId();
    return this.http.post<Review>(`${this.API_URL}/studios/${studioId}/reviews`, request);
  }

  update(id: string, request: UpdateReviewRequest): Observable<Review> {
    const studioId = this.getStudioId();
    return this.http.put<Review>(`${this.API_URL}/studios/${studioId}/reviews/${id}`, request);
  }

  delete(id: string): Observable<void> {
    const studioId = this.getStudioId();
    return this.http.delete<void>(`${this.API_URL}/studios/${studioId}/reviews/${id}`);
  }
}
