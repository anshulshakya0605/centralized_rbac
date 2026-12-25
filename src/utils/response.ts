import { Response } from "express"
import { HttpStatusCode } from "../shared/constants/httpStatus.constant"
import { ApiResponse, PaginationMeta, PaginatedResponse } from "../shared/types/api.types"

export const sendSuccess = <T>(
    res: Response,
    statusCode: HttpStatusCode,
    message: string,
    data?: T,
    requestId?: string
): Response<ApiResponse<T>> => {
    const payload: ApiResponse<T> = {
        success: true,
        message,
        ...(data !== undefined && {data}),
        ...(requestId && {requestId}),
        timestamp: new Date().toISOString()
    }

    return res.status(statusCode).json(payload);
}

export const sendSuccessList = <T>(
    res: Response,
    statusCode: HttpStatusCode,
    message: string,
    data: T[],
    meta: PaginationMeta,
    requestId?: string,

): Response<PaginatedResponse<T>> => {

    const payload: PaginatedResponse<T> = {
        success: true,
        message,
        data,
        meta,
        ...(requestId && {requestId}),
        timestamp: new Date().toISOString()
    }
    return res.status(statusCode).json(payload);
}

