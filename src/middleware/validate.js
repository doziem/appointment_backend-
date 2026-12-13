const AppError = require("../util/AppError");

module.exports =
  (schema, source = "body") =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        field: i.path.join(".") || source,
        message: i.message,
      }));
      return next(new AppError(422, "Validation failed", details));
    }
    req.valid = req.valid || {};
    req.valid[source] = result.data;
    next();
  };
