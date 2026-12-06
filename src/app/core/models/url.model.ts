export interface UrlDtoResponse {
  id: number;
  name: string;
  external_url: string;
  user_id?: number | null;
  url: string;
}

export interface UrlDtoRequest {
  name?: string;
  external_url: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface UrlUserStats {
  url_id: number;
  access_total: number;
}

export type UrlListResponse = ApiResponse<UrlDtoResponse[]>;
export type UrlResponse = ApiResponse<UrlDtoResponse>;
export type UrlUserStatsList = ApiResponse<UrlUserStats[]>;
