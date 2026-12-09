import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/auth.js';
import * as stationsService from './stations.service.js';

const router = Router();

const idParams = z.object({ id: z.coerce.number().int().positive() });
const slotsQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum mora biti u formatu GGGG-MM-DD.'),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await stationsService.listStations());
  }),
);

router.get(
  '/:id/slots',
  authenticate,
  validate({ params: idParams, query: slotsQuery }),
  asyncHandler(async (req, res) => {
    res.json(await stationsService.getAvailability(req.params.id, req.query.date));
  }),
);

export default router;
