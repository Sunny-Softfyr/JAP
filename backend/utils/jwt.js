import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load backend/.env so it resolves regardless of current working directory
dotenv.config({ path: path.join(__dirname, "../.env") });
// Fall back to default cwd .env if not found
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("FATAL: JWT_SECRET environment variable is required but not configured.");
}

const JWT_EXPIRES_IN = "7d";

/**
 * Generate JWT token
 * @param {Object} payload - User data to encode
 * @returns {string}
 */
export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Generate a short-lived, purpose-scoped JWT (e.g. single-application payment)
 * @param {Object} payload
 * @param {string} expiresIn
 * @returns {string}
 */
export function generateScopedToken(payload, expiresIn = "30m") {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verify JWT token
 * @param {string} token
 * @returns {Object|null}
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Extract token from Authorization header
 * @param {string} authHeader
 * @returns {string|null}
 */
export function extractToken(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.substring(7);
}
