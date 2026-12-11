import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import {
  categorySchema,
  createUserSchema,
  idParamsSchema,
  stationSchema,
  updateUserSchema,
  usersQuerySchema,
} from './admin.schemas.js';
import * as service from './admin.service.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    res.json(await service.getStats());
  }),
);

router.get(
  '/users',
  validate({ query: usersQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.listUsers(req.query));
  }),
);

router.post(
  '/users',
  validate({ body: createUserSchema }),
  asyncHandler(async (req, res) => {
    res.status(201).json(await service.createUser(req.body));
  }),
);

router.patch(
  '/users/:id',
  validate({ params: idParamsSchema, body: updateUserSchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.updateUser(req.params.id, req.user, req.body));
  }),
);

router.get(
  '/stations',
  asyncHandler(async (req, res) => {
    res.json(await service.listStations());
  }),
);

router.post(
  '/stations',
  validate({ body: stationSchema }),
  asyncHandler(async (req, res) => {
    res.status(201).json(await service.createStation(req.body));
  }),
);

router.put(
  '/stations/:id',
  validate({ params: idParamsSchema, body: stationSchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.updateStation(req.params.id, req.body));
  }),
);

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    res.json(await service.listCategories());
  }),
);

router.post(
  '/categories',
  validate({ body: categorySchema }),
  asyncHandler(async (req, res) => {
    res.status(201).json(await service.createCategory(req.body));
  }),
);

router.put(
  '/categories/:id',
  validate({ params: idParamsSchema, body: categorySchema }),
  asyncHandler(async (req, res) => {
    res.json(await service.updateCategory(req.params.id, req.body));
  }),
);

router.delete(
  '/categories/:id',
  validate({ params: idParamsSchema }),
  asyncHandler(async (req, res) => {
    await service.deleteCategory(req.params.id);
    res.status(204).end();
  }),
);

export default router;
