import z from "zod";


const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

export const menuIdParamSchema = z.object({
  id: objectIdSchema,
});

export const createMenuSchema = z.object(
    {
    title: z.string().trim().min(2),
    path: z.string().trim().startsWith('/', 'Menu path must start with /'),
    icon: z.string().trim().min(1),
    order: z.coerce.number().int().min(0).default(0),
    requiredPermission: z.string().trim().toLowerCase(),
    parentId: objectIdSchema.nullable().optional(),
    isActive: z.boolean().optional(),
    }
).strict();

export const updateMenuSchema = createMenuSchema.partial().strict();

export type CreateMenuRequestDto = z.infer<typeof createMenuSchema>;
export type UpdateMenuRequestDto = z.infer<typeof updateMenuSchema>;