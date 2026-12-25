
export interface AuthUserContext {
    userId: string;
    email: string;
    roleId: string;
    roleName: string;
    isRootAdmin: boolean;
    isTempPromoted: boolean;
    isFullOperational: boolean;
    permissions: string[];
}


declare global {
    namespace Express {
        interface Request {
            user?: AuthUserContext
        }
    }
}