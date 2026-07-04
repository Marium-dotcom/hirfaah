import mongoose from "mongoose";
import crypto from "crypto";

const passwordResetTokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  tokenHash: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    index: { expires: 0 }, // MongoDB TTL — auto-deletes the document when expiresAt is reached
  },
});

passwordResetTokenSchema.statics.createToken = async function (userId) {
  await this.deleteMany({ user: userId }); // clear any existing tokens for this user
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  await this.create({ user: userId, tokenHash });
  return rawToken; // only the raw token goes in the email — the hash is stored
};

passwordResetTokenSchema.statics.findByRawToken = function (rawToken) {
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  return this.findOne({ tokenHash, expiresAt: { $gt: new Date() } });
};

const PasswordResetToken = mongoose.model("PasswordResetToken", passwordResetTokenSchema);

export default PasswordResetToken;
