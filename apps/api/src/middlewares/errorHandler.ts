import { NextFunction, Request, Response } from "express";

export function notFound(req: Request, res: Response) {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("Unhandled error:", err);

  return res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
}