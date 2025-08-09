export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
  timestamp: string;
  requestId?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any[];
}

export interface PaginationResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any[];
  };
  timestamp: string;
  requestId?: string;
}