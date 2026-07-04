import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import PasswordResetToken from "../models/passwordResetToken.model.js";
import { sendPasswordResetEmail } from "../utils/mailer.js";

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Always respond with success to avoid leaking whether an email exists
    if (!user) {
      return res.status(200).json({ success: true });
    }

    const rawToken = await PasswordResetToken.createToken(user._id);
    const clientUrl =
      process.env.CLIENT_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://hirfaah.com"
        : "http://localhost:3000");
    const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

    await sendPasswordResetEmail(user, resetUrl);

    return res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ success: false, message: "Token and new password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const record = await PasswordResetToken.findByRawToken(token);
    if (!record) {
      return res.status(400).json({ success: false, message: "Reset link is invalid or has expired" });
    }

    const hashed = await bcrypt.hash(password, 12);
    await User.findByIdAndUpdate(record.user, { password: hashed });
    await record.deleteOne();

    return res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    next(error);
  }
};
