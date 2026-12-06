import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { UrlDtoRequest, UrlListResponse, UrlResponse, UrlUserStatsList } from '../../models/url.model';
import { UrlAccessListResponse } from '../../models/url-access.model';

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getUrls(): Observable<UrlListResponse> {
    return this.http.get<UrlListResponse>(`${this.baseUrl}/url/get`, {
      withCredentials: true,
    });
  }

  createUrl(request: UrlDtoRequest): Observable<UrlResponse> {
    const payload: UrlDtoRequest = {
      external_url: request.external_url,
      ...(request.name ? { name: request.name } : {}),
    };

    return this.http.post<UrlResponse>(`${this.baseUrl}/url/save`, payload, {
      withCredentials: true,
    });
  }

  deleteUrl(id: number): Observable<UrlResponse> {
    return this.http.delete<UrlResponse>(`${this.baseUrl}/url/delete/${id}`, {
      withCredentials: true,
    });
  }

  getUrlAccess(id: number): Observable<UrlAccessListResponse> {
    return this.http.get<UrlAccessListResponse>(`${this.baseUrl}/url/${id}/access`, {
      withCredentials: true,
    });
  }

  getUrlUserStats(): Observable<UrlUserStatsList> {
    return this.http.get<UrlUserStatsList>(`${this.baseUrl}/url/stats`, {
      withCredentials: true,
    });
  }
}
