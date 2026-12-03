const AppError = require('../utils/AppError');

/**
 * Validates req[source] against a zod schema.
 * Parsed (coerced, trimmed) values are exposed on req.valid[source].
 */
const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    return next(AppError.badRequest('Validation failed', result.error.flatten().fieldErrors));
  }
  req.valid = { ...req.valid, [source]: result.data };
  return next();
};

module.exports = validate;
