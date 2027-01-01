import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import * as authService from './auth.service.js' 
import { sendSuccess } from "../../utils/response";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.constant";
import { AUTH_MESSAGES, USER_MESSAGES } from "../../shared/constants/messages.constant";
import { LoginDto, RegisterDto, updateProfileDto } from "./auth.dto";
import { AppError } from "../../utils/app.error";


export const register = asyncHandler(
    async (req: Request<{}, {}, RegisterDto>, res:Response) => {
        const result = await authService.registerUser(req.body) ;
       return sendSuccess(
            res,
            HTTP_STATUS.CREATED,
            AUTH_MESSAGES.REGISTER_SUCCESS,
            result,
            String(req.id)
        )
    }
)

export const login = asyncHandler(
    async (req: Request<{}, {}, LoginDto>, res: Response) => {
        const result = await authService.loginUser(req.body)
       return sendSuccess(
            res,
            HTTP_STATUS.OK,
            AUTH_MESSAGES.LOGIN_SUCCESS,
            result,
            String(req.id)
        )
    }
)

export const updateProfile = asyncHandler(
    async(req: Request<{}, {}, updateProfileDto>, res: Response) => {
        if (!req.user) {
            throw new AppError(
                HTTP_STATUS.NOT_FOUND,
                USER_MESSAGES.NOT_FOUND
            )
        }
        const result = await authService.updateMyProfile(req.user?.userId, req.body);
        return sendSuccess(
            res,
            HTTP_STATUS.OK,
            AUTH_MESSAGES.PROFILE_UPDATED,
            result,
            String(req.id)
        )
    }
)

export const me = asyncHandler(
    async (req: Request, res: Response) => {
        if (!req.user) {
            throw new AppError(
                HTTP_STATUS.UNAUTHORIZED,
                AUTH_MESSAGES.UNAUTHORIZED
            )
        }

        const result = await authService.getMe(req.user.userId);
       return sendSuccess(
            res, 
            HTTP_STATUS.OK,
            AUTH_MESSAGES.ME_FETCHED,
            result,
            String(req.id)
        )
    }
)