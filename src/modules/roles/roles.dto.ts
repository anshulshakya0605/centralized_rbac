import z from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

export const roleIdParamSchema = z.object({
  id: objectIdSchema,
});

export const createRoleSchema = z.object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .transform((val) => val.toUpperCase()),
    level: z.coerce.number().int().min(1).max(99, 'Custom role level cannot exceed 99'),
    permissionIds: z.array(objectIdSchema).min(1, 'At least one permission is required'),
}).strict()

export const updateRoleSchema = z
  .object({
    level: z.coerce.number().int().min(1).max(99).optional(),
    permissionIds: z.array(objectIdSchema).min(1).optional(),
  })
  .strict();

export type CreateRoleRequestDto = z.infer<typeof createRoleSchema>;
export type UpdateRoleRequestDto = z.infer<typeof updateRoleSchema>;