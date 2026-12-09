import { z } from 'zod';

export const createAppointmentSchema = z.object({
  stationId: z.coerce.number().int().positive('Izaberite policijsku upravu.'),
  documentType: z.enum(['ID_CARD', 'PASSPORT'], { message: 'Izaberite vrstu dokumenta.' }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Izaberite datum.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Izaberite termin.'),
  note: z.string().trim().max(300).optional().or(z.literal('')),
});

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() });
