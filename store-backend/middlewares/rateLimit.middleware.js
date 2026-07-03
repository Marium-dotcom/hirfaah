import rateLimit from "express-rate-limit";

// General limit for all API routes.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300, // 300 requests per IP per window
  standardHeaders: "draft-8", // RateLimit-* response headers
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

// Stricter limit for login/register to slow down brute-force attempts.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  // Only count failed attempts so normal users aren't locked out.
  skipSuccessfulRequests: true,
  message: {
    message: "Too many login attempts, please try again in 15 minutes.",
  },
});
