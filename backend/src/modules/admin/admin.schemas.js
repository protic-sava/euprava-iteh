import { z } from 'zod';
import { registerSchema } from '../auth/auth.schemas.js';

const ROLES = ['CITIZEN', 'OFFICER', 'ADMIN'];
const time = z.string().regex(/^\d{2}:\d{2}$/, 'Vreme mora biti u formatu HH:MM.');

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() });

export const usersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum(ROLES).optional(),
});

export const createUserSchema = registerSchema.extend({ role: z.enum(ROLES) });

export const updateUserSchema = z
  .object({
    role: z.enum(ROLES).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((d) => d.role !== undefined || d.isActive !== undefined, 'Nema izmena.');

export const stationSchema = z
  .object({
    name: z.string().trim().min(3, 'Naziv je obavezan.').max(100),
    city: z.string().trim().min(2, 'Grad je obavezan.').max(60),
    address: z.string().trim().min(3, 'Adresa je obavezna.').max(200),
    phone: z.string().trim().max(30).optional().or(z.literal('')),
    opensAt: time,
    closesAt: time,
    slotMinutes: z.coerce.number().int().min(5).max(120),
    counters: z.coerce.number().int().min(1).max(20),
    isActive: z.boolean().default(true),
  })
  .refine((d) => d.closesAt > d.opensAt, {
    message: 'Kraj radnog vremena mora biti posle početka.',
    path: ['closesAt'],
  });

export const categorySchema = z.object({
  name: z.string().trim().min(3, 'Naziv je obavezan.').max(60),
  description: z.string().trim().max(200).optional().or(z.literal('')),
  isActive: z.boolean().default(true),
});
