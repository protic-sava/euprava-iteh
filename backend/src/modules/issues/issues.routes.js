import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { uploadPhoto } from '../../middleware/upload.js';
import { createIssueSchema, idParamsSchema, listQuerySchema, updateStatusSchema } from './issues.schemas.js';
import * as service from './issues.service.js';

const router = Router();

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    res.json(await service.listCategories());
  }),
);

router.get(
  '/public',
  validate({ query: listQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.listPublic(req.query));
  }),
);

router.use(authenticate);

router.post(
  '/',
  authorize('CITIZEN'),
  uploadPhoto('photo'),
  validate({ body: createIssueSchema }),
  asyncHandler(async (req, res) => {
    res.status(201).json(await service.createIssue(req.user.id, req.body, req.file));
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
    res.json(await service.getIssue(req.params.id, req.user));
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
