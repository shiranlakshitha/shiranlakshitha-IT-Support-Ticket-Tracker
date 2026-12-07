import { z } from "zod";

export const tagTypeFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Code must be at least 2 characters")
    .max(50, "Code must be 50 characters or fewer")
    .transform((value) => value.toUpperCase().replace(/\s+/g, "_"))
    .refine(
      (value) => /^[A-Z0-9_]+$/.test(value),
      "Code may only contain letters, numbers, and underscores"
    ),
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be 60 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or fewer")
    .optional()
    .default(""),
  isActive: z.boolean().optional().default(true),
});

export type TagTypeFormInput = z.infer<typeof tagTypeFormSchema>;

export const tagFormSchema = z.object({
  tagTypeId: z.string().trim().min(1, "Tag type is required"),
  label: z
    .string()
    .trim()
    .min(2, "Label must be at least 2 characters")
    .max(50, "Label must be 50 characters or fewer"),
  code: z
    .string()
    .trim()
    .max(50, "Code must be 50 characters or fewer")
    .optional()
    .transform((value) =>
      value ? value.toLowerCase().replace(/\s+/g, "_") : ""
    )
    .refine(
      (value) => value === "" || /^[a-z0-9_]+$/.test(value),
      "Code may only contain letters, numbers, and underscores"
    ),
  sortOrder: z.number().int().min(0, "Sort order must be 0 or greater").default(0),
  isDefault: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export type TagFormInput = z.infer<typeof tagFormSchema>;
