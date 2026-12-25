export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    requestId?: string;
    timestamp: string
}

export interface PaginatedResponse <T = unknown> extends ApiResponse<T []> {
    meta: PaginationMeta
}