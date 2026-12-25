# 🛡️ Enterprise Centralized RBAC & Server-Driven Menu System (MERN + TypeScript)

Production-grade **Modular Monolith** backend featuring **Database-Driven RBAC**, **Server-Driven Dynamic Menus**, **1-Click Temporary Admin Delegation**, **Repository Pattern**, **Centralized Responses/Messages**, **Pino Request Tracing**, and **Strict Zod Validation**.

---

## 1. Core Architectural Decisions (Why This Design?)

1. **Modular Architecture + Repository Layer:**
   - Code is organized by business domain (`auth`, `users`, `roles`, `menus`, `audit-logs`), not technical layers.
   - Flow: `Router ➔ Middlewares (RateLimit, Protect, Permission, Validate) ➔ Controller ➔ Service ➔ Repository ➔ Mongoose Model`.
   - **Repository Isolation:** Services never import Mongoose models directly; unit testing and DB migrations stay clean.

2. **Database-Driven Permissions & Server-Driven UI Menus:**
   - Frontend never hardcodes `if (role === 'ADMIN')`.
   - On `/auth/login` and `/auth/me`, Backend computes effective permissions and filters allowed Sidebar Menus, returning `{ user, permissions, menus }`.
   - Backend APIs always enforce permissions via `requirePermission('module:action')` middleware.

3. **Temporary Admin Delegation (Break-Glass Pattern):**
   - `SUPER_ADMIN` (`isRootAdmin: true`, seeded) is immutable—cannot be deleted, demoted, or edited via APIs.
   - In urgent scenarios, `SUPER_ADMIN` can promote any `EMPLOYEE` to `ADMIN` (1-click, optional expiry `tempRoleExpiresAt`) without sharing SuperAdmin credentials.
   - `ADMIN` holds **100% operational permissions & menus** (`*`) to handle urgent business tasks.
   - **Strict Guardrails:**
     - Only users with `baseRole === EMPLOYEE` can be temp-promoted (never `CLIENT`).
     - A temp-promoted user (`isTempPromoted: true`) **cannot** touch `isRootAdmin`, **cannot** promote/demote other users, and **cannot** extend their own `tempRoleExpiresAt`.
     - **Lazy Auto-Revert + Manual Revert:** If `tempRoleExpiresAt` passes, `protect` middleware automatically reverts `role = baseRole` (`EMPLOYEE`) before proceeding; `SUPER_ADMIN` can also manually revert anytime.

4. **Zero Hardcoded Strings & Standardized API Contract:**
   - All HTTP codes live in `src/shared/constants/httpStatus.ts`.
   - All success/error messages live in `src/shared/constants/messages.ts`.
   - All controllers use `sendSuccess(...)` or `sendPaginated(...)` with `String(req.id)` correlation.

---

## 2. Production Folder Structure

```text
rbac-backend/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts                          # Express app wiring (Helmet, Pino, CORS, Routes, ErrorHandler)
    ├── server.ts                       # DB connection, Server start, Graceful Shutdown (SIGTERM/SIGINT)
    │
    ├── config/
    │   ├── env.ts                      # Fail-fast Zod validation for environment variables
    │   ├── db.ts                       # Mongoose connection + connection event listeners
    │   └── logger.ts                   # Pino logger & pino-http requestId configuration
    │
    ├── shared/
    │   ├── constants/
    │   │   ├── httpStatus.ts           # HTTP_STATUS (200, 201, 400, 401, 403, 404, 429, 500)
    │   │   ├── messages.ts             # AUTH_MESSAGES, USER_MESSAGES, RBAC_MESSAGES, ERROR_MESSAGES
    │   │   └── roles.ts                # SYSTEM_ROLES ('SUPER_ADMIN', 'ADMIN', 'EMPLOYEE', 'CLIENT')
    │   ├── errors/
    │   │   └── AppError.ts             # Operational error class (message, statusCode, errorCode)
    │   ├── types/
    │   │   ├── api.types.ts            # ApiResponse<T>, PaginationMeta, PaginatedResponse<T>
    │   │   └── express.d.ts            # Global Express Request augmentation (req.user, req.id)
    │   └── utils/
    │       ├── asyncHandler.ts         # Eliminates repetitive try-catch in controllers
    │       ├── response.ts             # sendSuccess() & sendPaginated() helpers
    │       └── pagination.ts           # Safe page/limit parser (caps max limit to 100)
    │
    ├── middleware/
    │   ├── rateLimit.middleware.ts     # Global API limiter & strict Auth brute-force limiter
    │   ├── auth.middleware.ts          # protect: JWT verify + DB active check + Lazy temp-role expiry revert
    │   ├── permission.middleware.ts    # requirePermission(key) & blockTempAdminAction
    │   ├── validate.middleware.ts      # Zod body/query/params validator
    │   └── error.middleware.ts         # Global 4-param error handler (Zod, Mongoose, AppError, 500 + req.id)
    │
    ├── models/
    │   ├── user.model.ts               # User schema (role, baseRole, isTempPromoted, tempRoleExpiresAt, isRootAdmin)
    │   ├── role.model.ts               # Dynamic roles (name, level, permissions[], isSystem, isFullOperational)
    │   ├── permission.model.ts         # Granular keys (e.g., 'users:read', 'employee:promote', 'roles:create')
    │   ├── menu.model.ts               # Server-driven sidebar items (title, path, icon, order, requiredPermission)
    │   └── auditLog.model.ts           # Tracks role promotions, reversions, and permission changes
    │
    ├── modules/
    │   ├── auth/                       # Login, Register (Client), Get Me (User + Permissions + Menus)
    │   │   ├── auth.router.ts
    │   │   ├── auth.dto.ts
    │   │   ├── auth.controller.ts
    │   │   ├── auth.service.ts
    │   │   ├── auth.repository.ts
    │   │   └── auth.types.ts
    │   │
    │   ├── users/                      # List/Create Employees & Clients, Temp Promote/Revert Employee
    │   │   ├── users.router.ts
    │   │   ├── users.dto.ts
    │   │   ├── users.controller.ts
    │   │   ├── users.service.ts
    │   │   ├── users.repository.ts
    │   │   └── users.types.ts
    │   │
    │   ├── roles/                      # Dynamic Role & Permission CRUD (Future extensible roles)
    │   │   ├── roles.router.ts
    │   │   ├── roles.dto.ts
    │   │   ├── roles.controller.ts
    │   │   ├── roles.service.ts
    │   │   ├── roles.repository.ts
    │   │   └── roles.types.ts
    │   │
    │   └── menus/                      # Manage dynamic sidebar menu registry
    │       ├── menus.router.ts
    │       ├── menus.dto.ts
    │       ├── menus.controller.ts
    │       ├── menus.service.ts
    │       ├── menus.repository.ts
    │       └── menus.types.ts
    │
    └── scripts/
        └── seed.ts                     # Idempotent seed for Permissions, Menus, 4 System Roles & Root SuperAdmin
```

---

## 3. Production `.env.example`

```env
# Server
NODE_ENV=development
PORT=5000
LOG_LEVEL=debug

# Database
MONGO_URI=mongodb://localhost:27017/rbac_production

# Security & CORS
CORS_ORIGIN=http://localhost:5173
BCRYPT_SALT_ROUNDS=12

# JWT Authentication
JWT_ACCESS_SECRET=replace_with_min_32_char_random_crypto_secret_key
JWT_ACCESS_EXPIRES_IN=1d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=10

# Root SuperAdmin Seed Credentials (Immutable Account)
SUPER_ADMIN_NAME=Root SuperAdmin
SUPER_ADMIN_EMAIL=superadmin@company.com
SUPER_ADMIN_PASSWORD=ChangeMe@StrongPass123!
```

---

## 4. Database Schema Design (MongoDB + Mongoose)

### A. `Permission`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `key` | `String (unique, index)` | e.g., `'dashboard:view'`, `'users:read'`, `'employee:promote'`, `'roles:manage'` |
| `module` | `String` | e.g., `'users'`, `'roles'`, `'clients'`, `'reports'` |
| `description` | `String` | Human-readable label for Role Builder UI |

### B. `Role`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `name` | `String (unique, uppercase)` | `'SUPER_ADMIN'`, `'ADMIN'`, `'EMPLOYEE'`, `'CLIENT'`, or future `'MANAGER'` |
| `level` | `Number` | `100` (SuperAdmin), `50` (Admin), `20` (Employee), `10` (Client) |
| `isSystem` | `Boolean` | `true` for core 4 roles (prevents accidental deletion) |
| `isFullOperational` | `Boolean` | `true` for `SUPER_ADMIN` & `ADMIN` (grants all operational permissions & menus) |
| `permissions` | `[ObjectId -> Permission]` | Ignored if `isFullOperational: true` (gets all!) |

### C. `Menu` (Server-Driven UI)
| Field | Type | Notes |
| :--- | :--- | :--- |
| `title` | `String` | e.g., `'Dashboard'`, `'Employees'`, `'Role Builder'`, `'Clients'` |
| `path` | `String (unique)` | Frontend route e.g., `'/dashboard'`, `'/employees'`, `'/roles'` |
| `icon` | `String` | Icon identifier for React e.g., `'LayoutDashboard'`, `'Users'`, `'Shield'` |
| `order` | `Number` | Sorting order in Sidebar |
| `requiredPermission` | `String` | Permission key needed to see this menu e.g., `'users:read'` |
| `parentId` | `ObjectId | null` | Supports nested dropdown menus |
| `isActive` | `Boolean` | Global toggle |

### D. `User`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `name` | `String` | Required |
| `email` | `String (unique, index)` | Lowercase |
| `password` | `String (select: false)` | Bcrypt hashed |
| `role` | `ObjectId -> Role` | Current **active** role |
| `baseRole` | `ObjectId -> Role` | Permanent role (stays `EMPLOYEE` during temp promotion) |
| `isRootAdmin` | `Boolean (default: false)` | `true` ONLY for seeded `SUPER_ADMIN` (Immutable lock) |
| `isTempPromoted` | `Boolean (default: false)` | `true` while temporarily elevated to `ADMIN` |
| `tempRoleExpiresAt` | `Date | null` | Optional auto-expiry timestamp (shown in UI) |
| `promotedBy` | `ObjectId -> User | null` | Reference to who delegated access |
| `isActive` | `Boolean (default: true)` | Soft-disable account |

---

## 5. Standardized Response & Pagination Contract

No controller ever calls `res.status(...).json(...)` manually.

### Helper Usage in Controllers
```typescript
// Standard Success
return sendSuccess(
  res,
  HTTP_STATUS.CREATED,
  AUTH_MESSAGES.REGISTER_SUCCESS,
  result,
  String(req.id)
);

// Paginated Success
return sendPaginated(
  res,
  HTTP_STATUS.OK,
  USER_MESSAGES.LIST_FETCHED,
  users,
  paginationMeta,
  String(req.id)
);
```

### JSON Output Structure
```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": [ ... ],
  "meta": {
    "total": 45,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "requestId": "c7a9f2b1-84c3-4e21-9b10-12a4b5c6d7e8",
  "timestamp": "2026-12-22T18:10:00.000Z"
}
```

---

## 6. Core API Endpoints Map

### Auth Module (`/api/v1/auth`)
- `POST /login` — Validates credentials, checks lazy temp-expiry, returns JWT + `{ user, permissions, menus }`.
- `POST /register` — Public signup (assigns `CLIENT` role only).
- `GET /me` — Protected; returns fresh `{ user, permissions, menus }` (used on React app refresh so UI stays synced if role/expiry changed!).

### Users & Delegation Module (`/api/v1/users`)
- `GET /` — Paginated list (`?page=1&limit=10&role=EMPLOYEE&search=...`) — requires `users:read`.
- `POST /` — Create `EMPLOYEE` / `CLIENT` / custom role user — requires `users:create`.
- `PATCH /:id/temp-promote` — **1-Click Promote Employee ➔ Admin** (Body: `{ expiresInHours?: number }`).
  - Checks: Actor must NOT be `isTempPromoted`; Target's `baseRole` MUST be `EMPLOYEE`.
- `PATCH /:id/revert-role` — **Manual Revert Admin ➔ Employee**.
  - Checks: Actor must NOT be `isTempPromoted`; Target MUST have `isTempPromoted: true`.
- `DELETE /:id` — Soft/hard delete user (Blocks if `target.isRootAdmin === true`).

### Roles & Permissions Module (`/api/v1/roles`)
- `GET /permissions` — All available permissions grouped by module.
- `GET /` — List all roles (including future custom roles).
- `POST /` — Create future role (e.g., `MANAGER`) with selected permissions.
- `PATCH /:id` — Update custom role permissions (Blocks modifying `SUPER_ADMIN`).

### Menus Module (`/api/v1/menus`)
- `GET /` — All menu definitions (for admin management).
- `POST /` / `PATCH /:id` — Add or toggle dynamic sidebar items mapped to a `requiredPermission`.

---

## 7. End-to-End Request Lifecycle (With Temp Expiry Check)

```text
1. Client Request (GET /api/v1/users?page=1&limit=10) + Header: Authorization: Bearer <jwt>
   ▼
2. [pino-http] Assigns unique `req.id` & starts request timer
   ▼
3. [helmet + cors + rateLimit] Checks security headers, origin, and request quota
   ▼
4. [protect middleware]
   - Verifies JWT -> Fetches User + active Role from DB
   - IF (user.isTempPromoted && user.tempRoleExpiresAt && now > tempRoleExpiresAt):
       -> Auto-reverts `user.role = user.baseRole`, `isTempPromoted = false`, `tempRoleExpiresAt = null` in DB!
   - Attaches `req.user` (with fresh active role & permissions)
   ▼
5. [requirePermission('users:read')]
   - Checks if `req.user.role.isFullOperational` OR `'users:read'` in `req.user.permissions`
   - Else -> throws AppError(ERROR_MESSAGES.FORBIDDEN, 403)
   ▼
6. [validate(listUsersQuerySchema)]
   - Zod validates & strips unsafe query params
   ▼
7. [users.controller.ts] -> Extracts validated query -> Calls `usersService.getUsers(...)`
   ▼
8. [users.service.ts] -> Applies business filters & `getPaginationOptions()` -> Calls `usersRepository.findPaginated(...)`
   ▼
9. [users.repository.ts] -> Executes `.find().skip().limit().lean()` & `.countDocuments()` on Mongoose `User` model
   ▼
10. [sendPaginated(...)] -> Formats standard JSON with `meta` & `String(req.id)` -> Logged by Pino -> Sent to Client!
```

---

## 8. Frontend (React + TS) Server-Driven Flow

1. **Auth Context / Store (`useAuthStore`):** Holds `{ user, permissions: string[], menus: MenuItem[], isLoading }`.
2. **On App Load:** Calls `GET /api/v1/auth/me` so if SuperAdmin promoted/reverted the Employee (or timer expired), the Frontend UI immediately updates menus!
3. **Dynamic Sidebar (`Sidebar.tsx`):**
   ```tsx
   // Zero role checks! Purely server-driven:
   {menus.map((item) => (
     <NavLink key={item.path} to={item.path}>
       <DynamicIcon name={item.icon} />
       <span>{item.title}</span>
     </NavLink>
   ))}
   ```
4. **Temp-Admin Banner (`TempAdminBanner.tsx`):**
   - If `user.isTempPromoted === true`, top bar shows a live countdown badge:
     `⚡ Acting as Temporary Admin — Expires in 03h 42m`
5. **Action-Level Guard (`<Can permission="employee:promote">...</Can>`):**
   - Checks `permissions.includes('*') || permissions.includes(permission)` to render buttons cleanly without checking role names!