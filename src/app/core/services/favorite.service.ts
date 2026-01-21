import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import {
  Favorite,
  CreateFavoriteRequest,
  PageResponse
} from '../models/show.model';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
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

  getMyFavorites(page = 0, size = 12): Observable<PageResponse<Favorite>> {
    const studioId = this.getStudioId();
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', 'createdAt')
      .set('sortDir', 'desc');

    return this.http.get<PageResponse<Favorite>>(
      `${this.API_URL}/studios/${studioId}/favorites`,
      { params }
    );
  }

  isFavorited(showId: string): Observable<boolean> {
    const studioId = this.getStudioId();
    return this.http.get<boolean>(
      `${this.API_URL}/studios/${studioId}/favorites/check/${showId}`
    );
  }

  addFavorite(request: CreateFavoriteRequest): Observable<Favorite> {
    const studioId = this.getStudioId();
    return this.http.post<Favorite>(
      `${this.API_URL}/studios/${studioId}/favorites`,
      request
    );
  }

  removeFavorite(showId: string): Observable<void> {
    const studioId = this.getStudioId();
    return this.http.delete<void>(
      `${this.API_URL}/studios/${studioId}/favorites/show/${showId}`
    );
  }
}
