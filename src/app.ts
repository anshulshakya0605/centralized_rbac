import express from 'express'
import helmet from 'helmet';
import cors from 'cors'
import { env } from './config/env';
import { httpLogger } from './config/logger';
import { globalLimiter } from './middlewares/rateLimit.middleware';
import { sendSuccess } from './utils/response';
import { HTTP_STATUS } from './shared/constants/httpStatus.constant';
import { AppError } from './utils/app.error';
import { COMMON_MESSAGES } from './shared/constants/messages.constant';
import { errorMiddleware } from './middlewares/error.middleware';
import authRouter from './modules/auth/auth.router.js'
import usersRouter from './modules/users/users.router.js'
import rolesRouter from './modules/roles/roles.router';
import menusRouter from './modules/menus/menus.router';

const app = express()

// 1. Trust Nginx/Load Balancer proxy (Rate limiter ko real client IP milega!)
app.set('trust proxy', 1);

// 2. Security & Observability Middlewares
app.use(helmet());

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

app.use(httpLogger); // Assigns req.id & logs every request

app.use(express.json({ limit: '10kb' })); // Body size limit (Memory exhaustion shield)

app.use('/api', globalLimiter);

// 3. Health Check Route (Docker/AWS Load Balancer ke liye)
app.get('/health', (req, res) => {
    return sendSuccess(
        res,
        HTTP_STATUS.OK,
        'Server is healthy',
        { uptime: process.uptime() },
        String(req.id));
});

// 4. Feature Routes
// app.use('/api/v1/auth', authRouter);

app.use('/api/v1/auth', authRouter);

app.use('/api/v1/users', usersRouter);

app.use('/api/v1/roles', rolesRouter);

app.use('/api/v1/menus', menusRouter);

// 5. 404 Not Found Handler
app.use((_req, _res, next) => {
    next(
        new AppError(
            HTTP_STATUS.NOT_FOUND,
            COMMON_MESSAGES.ROUTE_NOT_FOUND,
        ));
});

// 6. Global Error Handler (ALWAYS LAST!)
app.use(errorMiddleware);

export default app;