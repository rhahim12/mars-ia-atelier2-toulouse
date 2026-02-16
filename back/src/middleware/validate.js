import { ZodError } from "zod";

const formatIssues = (error) =>
  error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

const applySchema = (schema, value) => {
  const result = schema.safeParse(value);
  if (!result.success) {
    return { ok: false, error: result.error };
  }
  return { ok: true, data: result.data };
};

export default function validateRequest({ body, params, query } = {}) {
  return (req, res, next) => {
    if (params) {
      const parsed = applySchema(params, req.params);
      if (!parsed.ok) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          target: "params",
          details: formatIssues(parsed.error),
        });
      }
      req.params = parsed.data;
    }

    if (query) {
      const parsed = applySchema(query, req.query);
      if (!parsed.ok) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          target: "query",
          details: formatIssues(parsed.error),
        });
      }
      req.query = parsed.data;
    }

    if (body) {
      const parsed = applySchema(body, req.body);
      if (!parsed.ok) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          target: "body",
          details: formatIssues(parsed.error),
        });
      }
      req.body = parsed.data;
    }

    return next();
  };
}
