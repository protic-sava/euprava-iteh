import { z } from 'zod';
import { badRequest } from '../utils/httpError.js';

// default zod messages are in English, schemas override them where a specific message is needed
z.setErrorMap((issue, ctx) => {
  if (issue.code === z.ZodIssueCode.invalid_type) {
    const missing = ['undefined', 'null', 'nan'].includes(issue.received);
    return { message: missing ? 'Polje je obavezno.' : 'Neispravna vrednost.' };
  }
  if (issue.code === z.ZodIssueCode.invalid_enum_value) {
    return { message: 'Izabrana vrednost nije dozvoljena.' };
  }
  if (issue.code === z.ZodIssueCode.too_big && issue.type === 'string') {
    return { message: `Najviše ${issue.maximum} karaktera.` };
  }
  return { message: ctx.defaultError };
});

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
