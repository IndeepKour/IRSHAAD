import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";


interface CustomJwtPayload extends JwtPayload {
  userId: string;
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  console.log("Authorization Header:", authHeader);

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Authorization token missing",
    });
  }
  
  
  const token = authHeader.split(" ")[1];

  console.log("Extracted Token:", token);

  try {
    const decoded = jwt.verify(
      token,
      env.JWT_SECRET
    ) as CustomJwtPayload;

    console.log("Decoded Payload:", decoded);

    req.userId = decoded.userId;

    next();
  } catch (error) {
    console.log("JWT Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}

