import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
// Load environment variables from .env before reading the JWT signing secret.
import "dotenv/config";
// Captured once when this module is loaded; token verification uses this secret.
const { JWT_SECRET } = process.env;

/**
 * Application-specific claims expected in an authenticated user's JWT.
 * This interface describes the TypeScript shape only; it does not validate
 * the decoded payload at runtime or exclude standard JWT claims such as exp.
 */
interface AuthUser {
  id: string;
  username: string;
  role: "admin" | "customer";
}

/**
 * Authenticate a request using an Authorization: Bearer <token> header.
 *
 * Successful verification makes the decoded user available to later middleware
 * and route handlers as response.locals.user, then continues the Express chain.
 * Missing credentials or verification failures end the request with HTTP 401.
 */
export function authenticateUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  // Express exposes the incoming Authorization header under a lowercase key.
  const authHeader = request.headers.authorization;
  // Optional chaining also handles a missing header. The prefix check is
  // case-sensitive and requires the space after "Bearer".
  if (!authHeader?.startsWith("Bearer ")) {
    // Returning prevents unauthenticated requests from reaching later handlers.
    return response.status(401).send({ message: "Authentication Required" });
  }

  // Extract the second space-separated segment as the token. Empty or otherwise
  // invalid tokens are rejected by jwt.verify in the try block below.
  const token = authHeader.split(" ")[1];
  try {
    // Verify the signature using the configured secret and check applicable
    // time claims (for example, exp and nbf) before trusting the payload.
    // The ! only suppresses TypeScript's undefined warning; it does not check
    // configuration at runtime. A missing secret causes verification to fail.
    // Likewise, "as AuthUser" asserts a type without validating claim shapes.
    const user = jwt.verify(token, JWT_SECRET!) as AuthUser;
    // locals belongs to this response/request cycle, allowing downstream
    // handlers to reuse the verified payload without decoding the token again.
    response.locals.user = user;
    // Hand control to the next middleware or route handler only after success.
    next();
  } catch {
    // Use one response for verification errors such as an invalid signature,
    // malformed token, or expired token, without exposing internal error details.
    // This catch also covers synchronous errors thrown inside the try block.
    response.status(401).send({ message: "Invalid or expired token" });
  }
}

/**
 * Authorize an already authenticated user for an administrator-only endpoint.
 *
 * Register authenticateUser before this middleware: it relies on
 * response.locals.user being populated and does not handle a missing user.
 * Authentication establishes identity; this role check determines access.
 */
export function requireAdmin(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  // A verified user with any role other than "admin" is forbidden (HTTP 403).
  // Return immediately so the protected handler cannot run after denial.
  if (response.locals.user.role !== "admin") {
    return response
      .status(403)
      .send({ message: "Administrator access required" });
  }
  // Administrators may continue to the protected route handler.
  next();
}
