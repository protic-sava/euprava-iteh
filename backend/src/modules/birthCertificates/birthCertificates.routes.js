import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import {
  createRequestSchema,
  idParamsSchema,
  listQuerySchema,
  updateStatusSchema,
} from './birthCertificates.schemas.js';
import * as service from './birthCertificates.service.js';
import { writeCertificatePdf } from './certificatePdf.js';
import { badRequest } from '../../utils/httpError.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('CITIZEN'),
  validate({ body: createRequestSchema }),
  asyncHandler(async (req, res) => {
    res.status(201).json(await service.createRequest(req.user.id, req.body));
  }),
);

router.get(
  '/my',
  authorize('CITIZEN'),
  asyncHandler(async (req, res) => {
    res.json(await service.listForUser(req.user.id));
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

router.get(
  '/:id',
  validate({ params: idParamsSchema }),
  asyncHandler(async (req, res) => {
    const row = await service.getForUser(req.params.id, req.user);
    res.json(service.toRequestDto(row));
  }),
);

router.get(
  '/:id/pdf',
  validate({ params: idParamsSchema }),
  asyncHandler(async (req, res) => {
    const row = await service.getForUser(req.params.id, req.user);
    if (row.status !== 'APPROVED') {
      throw badRequest('Izvod još nije izdat.');
    }
    const request = service.toRequestDto(row);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="izvod-${request.certificateNumber}.pdf"`);
    writeCertificatePdf(request, res);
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
