import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import {
  Show,
  CreateShowRequest,
  UpdateShowRequest,
  PageResponse,
  ShowType,
  MediaUploadResponse
} from '../models/show.model';

@Injectable({
  providedIn: 'root'
})
export class ShowService {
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

  getAll(page = 0, size = 12, type?: ShowType): Observable<PageResponse<Show>> {
    const studioId = this.getStudioId();
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', 'createdAt')
      .set('sortDir', 'desc');

    if (type) {
      params = params.set('type', type);
    }

    return this.http.get<PageResponse<Show>>(
      `${this.API_URL}/studios/${studioId}/shows`,
      { params }
    );
  }

  getById(id: string): Observable<Show> {
    const studioId = this.getStudioId();
    return this.http.get<Show>(`${this.API_URL}/studios/${studioId}/shows/${id}`);
  }

  create(request: CreateShowRequest): Observable<Show> {
    const studioId = this.getStudioId();
    return this.http.post<Show>(`${this.API_URL}/studios/${studioId}/shows`, request);
  }

  update(id: string, request: UpdateShowRequest): Observable<Show> {
    const studioId = this.getStudioId();
    return this.http.put<Show>(`${this.API_URL}/studios/${studioId}/shows/${id}`, request);
  }

  delete(id: string): Observable<void> {
    const studioId = this.getStudioId();
    return this.http.delete<void>(`${this.API_URL}/studios/${studioId}/shows/${id}`);
  }

  /**
   * Upload media files for a show.
   * Only admin users can upload media files.
   *
   * @param showId The show ID
   * @param files The files to upload (PNG, JPEG, JPG only)
   * @returns MediaUploadResponse with uploaded file paths
   */
  uploadMedia(showId: string, files: File[]): Observable<MediaUploadResponse> {
    const studioId = this.getStudioId();
    const formData = new FormData();

    // Append each file to FormData
    for (const file of files) {
      formData.append('files', file);
    }

    return this.http.post<MediaUploadResponse>(
      `${this.API_URL}/studios/${studioId}/shows/${showId}/media`,
      formData
    );
  }

  /**
   * Get media files for a show.
   *
   * @param showId The show ID
   * @returns List of media file paths
   */
  getMediaFiles(showId: string): Observable<string[]> {
    const studioId = this.getStudioId();
    return this.http.get<string[]>(
      `${this.API_URL}/studios/${studioId}/shows/${showId}/media`
    );
  }

  /**
   * Get the full URL for a media file.
   *
   * @param relativePath The relative path of the media file
   * @returns Full URL to access the media file
   */
  getMediaUrl(relativePath: string): string {
    return `http://localhost:8080/uploads/${relativePath}`;
  }
}
