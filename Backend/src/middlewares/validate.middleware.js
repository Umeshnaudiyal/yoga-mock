const ApiError = require('../utils/ApiError');

/** Format Zod issues into a flat field-level lookup map for crisp frontend form feedback. */
function formatZodIssues(issues) {
  const formatted = {};
  for (const issue of issues) {
    const pathKey = issue.path.length ? issue.path.join('.') : 'root';
    if (!formatted[pathKey]) {
      formatted[pathKey] = issue.message;
    }
  }
  return formatted;
}

/** Validate req.body, req.query, and/or req.params against Zod schemas. */
function validate({ body, query, params }) {
  return function zodValidationMiddleware(req, _res, next) {
    if (body) {
      const result = body.safeParse(req.body);
      if (!result.success) {
        return next(
          new ApiError(400, 'Please check the submitted fields', 'VALIDATION_ERROR', {
            fields: formatZodIssues(result.error.issues),
          })
        );
      }
      req.body = result.data;
    }

    if (query) {
      const result = query.safeParse(req.query);
      if (!result.success) {
        return next(
          new ApiError(400, 'Invalid query parameters', 'VALIDATION_ERROR', {
            fields: formatZodIssues(result.error.issues),
          })
        );
      }
      req.query = result.data;
    }

    if (params) {
      const result = params.safeParse(req.params);
      if (!result.success) {
        return next(
          new ApiError(400, 'Invalid route parameters', 'VALIDATION_ERROR', {
            fields: formatZodIssues(result.error.issues),
          })
        );
      }
      req.params = result.data;
    }

    return next();
  };
}

module.exports = validate;

