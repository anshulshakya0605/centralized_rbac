import { PaginationMeta } from "../shared/types/api.types";


export interface PaginationOptions {
    page: number;
    limit: number;
    skip: number;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

export const getPaginationOptions = (
    rawPage?: unknown,
    rawLimit?: unknown
): PaginationOptions => {
    const parsedPage = Number(rawPage);
    const parsedLimit = Number(rawLimit);
    
    const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : DEFAULT_PAGE;

    const limit = Number.isFinite(parsedLimit) && parsedLimit >= 1 ? Math.min(Math.floor(parsedLimit), MAX_LIMIT) : DEFAULT_LIMIT;
    
    return {
        page,
        limit,
        skip: (page - 1) * limit
    }
}

export const buildPaginationMeta = (
    total: number,
    page: number,
    limit: number,
): PaginationMeta => {
    const totalPages = Math.ceil( total / limit) || 1;

    return {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1

    }
}