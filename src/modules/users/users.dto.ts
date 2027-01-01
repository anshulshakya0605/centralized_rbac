import z from "zod";

export const userIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB user ID format'),
});

export const createUserSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    roleName: z.string().trim().min(2).transform((val) => val.toUpperCase()),
  })
  .strict();

export const updateUserSchema = z.object({
  name: z.string().min(2).trim().optional(),
  email: z.email("Please enter correct email").trim().toLowerCase().optional(),
  password: z.string().min(6).optional(),
  roleName: z.string().trim().min(2).transform((role) => role.toUpperCase()).optional(),
  isActive: z.boolean().optional()
}).strict()

export const tempPromoteSchema = z
  .object({
    // Optional: Agar bheja to auto-expire timer lagega; warna manual revert tak Admin rahega
    expiresInHours: z.coerce.number().positive().max(720, 'Max delegation is 720 hours (30 days)').optional(),
  })
  .strict();

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().trim().optional(),
  role: z.string().trim().optional(),
  isTempPromoted: z.enum(['true', 'false']).optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
export type TempPromoteDto = z.infer<typeof tempPromoteSchema>;
export type ListUsersQueryDto = z.infer<typeof listUsersQuerySchema>;