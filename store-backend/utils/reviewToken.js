import jwt from "jsonwebtoken";

const REVIEW_TOKEN_EXPIRY = "60d";

export const signReviewToken = (orderId) =>
  jwt.sign(
    { orderId: String(orderId), purpose: "review" },
    process.env.JWT_SECRET,
    { expiresIn: REVIEW_TOKEN_EXPIRY }
  );

// Returns the orderId, or null if the token is invalid, expired,
// or was issued for another purpose (e.g. an auth token).
export const verifyReviewToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "review" || !decoded.orderId) return null;
    return decoded.orderId;
  } catch {
    return null;
  }
};
