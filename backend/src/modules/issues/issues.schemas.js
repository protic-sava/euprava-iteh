import { z } from 'zod';

// rough bounding box of Serbia
const LAT = [42.2, 46.2];
const LNG = [18.8, 23.1];

export const createIssueSchema = z
  .object({
    title: z.string().trim().min(5, 'Naslov mora imati najmanje 5 karaktera.').max(100),
    description: z.string().trim().min(10, 'Opišite problem sa najmanje 10 karaktera.').max(2000),
    categoryId: z.coerce.number().int().positive('Izaberite kategoriju.'),
    latitude: z.coerce.number({ message: 'Označite lokaciju na mapi.' }),
    longitude: z.coerce.number({ message: 'Označite lokaciju na mapi.' }),
    address: z.string().trim().max(150).optional().or(z.literal('')),
  })
  .refine(
    (d) => d.latitude >= LAT[0] && d.latitude <= LAT[1] && d.longitude >= LNG[0] && d.longitude <= LNG[1],
    { message: 'Lokacija mora biti na teritoriji Srbije.', path: ['latitude'] },
  );

export const listQuerySchema = z.object({
  status: z.enum(['REPORTED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
});

export const updateStatusSchema = z
  .object({
    status: z.enum(['IN_PROGRESS', 'RESOLVED', 'REJECTED']),
    comment: z.string().trim().max(300).optional().or(z.literal('')),
  })
  .refine((d) => d.status !== 'REJECTED' || (d.comment && d.comment.length >= 5), {
    message: 'Navedite razlog odbijanja prijave.',
    path: ['comment'],
  });

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() });
