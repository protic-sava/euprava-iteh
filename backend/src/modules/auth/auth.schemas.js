import { z } from 'zod';
import { isValidJmbg } from '../../utils/jmbg.js';

const password = z
  .string()
  .min(8, 'Lozinka mora imati najmanje 8 karaktera.')
  .max(72, 'Lozinka je predugačka.')
  .regex(/[A-Z]/, 'Lozinka mora sadržati bar jedno veliko slovo.')
  .regex(/[0-9]/, 'Lozinka mora sadržati bar jednu cifru.');

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 /-]{6,20}$/, 'Broj telefona nije ispravan.')
  .optional()
  .or(z.literal(''));

export const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'Ime je obavezno.').max(50),
  lastName: z.string().trim().min(2, 'Prezime je obavezno.').max(50),
  jmbg: z.string().trim().refine(isValidJmbg, 'JMBG nije ispravan.'),
  email: z.string().trim().toLowerCase().email('Email adresa nije ispravna.').max(120),
  phone,
  password,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email adresa nije ispravna.'),
  password: z.string().min(1, 'Lozinka je obavezna.'),
});

export const updateProfileSchema = z.object({ phone });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Unesite trenutnu lozinku.'),
    newPassword: password,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: 'Nova lozinka mora biti različita od trenutne.',
    path: ['newPassword'],
  });
