import { z } from 'zod';
import { isValidJmbg } from '../../utils/jmbg.js';

const name = (label) => z.string().trim().min(2, `${label} je obavezno.`).max(50);

const jmbgMatchesDate = (jmbg, date) => {
  const [y, m, d] = date.split('-');
  return jmbg.slice(0, 2) === d && jmbg.slice(2, 4) === m && jmbg.slice(4, 7) === y.slice(1);
};

export const createRequestSchema = z
  .object({
    subjectFirstName: name('Ime'),
    subjectLastName: name('Prezime'),
    subjectJmbg: z.string().trim().refine(isValidJmbg, 'JMBG nije ispravan.'),
    dateOfBirth: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum rođenja nije ispravan.')
      .refine((d) => new Date(d) < new Date(), 'Datum rođenja mora biti u prošlosti.'),
    placeOfBirth: z.string().trim().min(2, 'Mesto rođenja je obavezno.').max(80),
    municipality: z.string().trim().min(2, 'Opština upisa je obavezna.').max(80),
    fatherName: z.string().trim().max(100).optional().or(z.literal('')),
    motherName: z.string().trim().min(2, 'Ime i prezime majke je obavezno.').max(100),
    purpose: z.string().trim().min(3, 'Svrha izdavanja je obavezna.').max(200),
    copies: z.coerce.number().int().min(1).max(5).default(1),
  })
  .refine((data) => jmbgMatchesDate(data.subjectJmbg, data.dateOfBirth), {
    message: 'Datum rođenja se ne poklapa sa JMBG-om.',
    path: ['dateOfBirth'],
  });

export const listQuerySchema = z.object({
  status: z.enum(['SUBMITTED', 'IN_PROGRESS', 'APPROVED', 'REJECTED']).optional(),
});

export const updateStatusSchema = z
  .object({
    status: z.enum(['IN_PROGRESS', 'APPROVED', 'REJECTED']),
    officerNote: z.string().trim().max(300).optional().or(z.literal('')),
  })
  .refine((data) => data.status !== 'REJECTED' || (data.officerNote && data.officerNote.length >= 5), {
    message: 'Za odbijanje zahteva potrebno je navesti razlog.',
    path: ['officerNote'],
  });

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() });
