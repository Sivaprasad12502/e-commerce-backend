import type {
  NextFunction,
  Request,
  Response,
} from "express";
import type { ZodType } from "zod";

export function validate(
  schema: ZodType,
  target:
    | "body"
    | "query"
    | "params" = "body"
) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ) => {
    const result =
      schema.safeParse(req[target]);

    if (!result.success) {
      next(result.error);
      return;
    }

    if (target === "body") {
      req.body = result.data;
    } else if (target === "query") {
      Object.assign(
        req.query,
        result.data
      );
    } else {
      Object.assign(
        req.params,
        result.data
      );
    }

    next();
  };
}