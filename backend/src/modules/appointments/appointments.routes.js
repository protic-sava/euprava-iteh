import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import {
  createAppointmentSchema,
  idParamsSchema,
  listQuerySchema,
  updateStatusSchema,
} from './appointments.schemas.js';
import * as service from './appointments.service.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('CITIZEN'),
  validate({ body: createAppointmentSchema }),
  asyncHandler(async (req, res) => {
    res.status(201).json(await service.bookAppointment(req.user.id, req.body));
  }),
);

router.get(
  '/my',
  authorize('CITIZEN'),
  asyncHandler(async (req, res) => {
    res.json(await service.listForUser(req.user.id));
  }),
);

router.patch(
  '/:id/cancel',
  authorize('CITIZEN'),
  validate({ params: idParamsSchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.cancelByCitizen(req.params.id, req.user.id));
  }),
);

router.get(
  '/',
  authorize('OFFICER', 'ADMIN'),
  validate({ query: listQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.listAll(req.query));
  }),
);

router.patch(
  '/:id/status',
  authorize('OFFICER', 'ADMIN'),
  validate({ params: idParamsSchema, body: updateStatusSchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.updateStatus(req.params.id, req.user, req.body));
  }),
);

export default router;
