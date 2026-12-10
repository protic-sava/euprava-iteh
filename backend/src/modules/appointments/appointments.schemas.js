import { z } from 'zod';

export const createAppointmentSchema = z.object({
  stationId: z.coerce.number().int().positive('Izaberite policijsku upravu.'),
  documentType: z.enum(['ID_CARD', 'PASSPORT'], { message: 'Izaberite vrstu dokumenta.' }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Izaberite datum.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Izaberite termin.'),
  note: z.string().trim().max(300).optional().or(z.literal('')),
});

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() });

export const listQuerySchema = z.object({
  stationId: z.coerce.number().int().positive().optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  status: z.enum(['BOOKED', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
});

export const updateStatusSchema = z
  .object({
    status: z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED']),
    officerNote: z.string().trim().max(300).optional().or(z.literal('')),
  })
  .refine((d) => d.status !== 'CANCELLED' || (d.officerNote && d.officerNote.length >= 5), {
    message: 'Navedite razlog otkazivanja termina.',
    path: ['officerNote'],
  });
