import { badRequest } from '../utils/httpError.js';

export const validate = (schemas) => (req, res, next) => {
  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;

    const result = schemas[key].safeParse(req[key] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(badRequest(details[0]?.message || 'Neispravni podaci.', details));
    }
    req[key] = result.data;
  }
  next();
};
