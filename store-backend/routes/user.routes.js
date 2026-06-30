import express from "express";
import {
  register,
  login,
  logout,
  getMe,
  updateUserAcceptance,
} from "../controllers/user.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.patch(
  "/:id/acceptance",
  protect,
  authorize("admin"),
  updateUserAcceptance
);

export default router;