import express from "express";
import multer from "multer";
import { submitApplication } from "../controllers/application.controller.js";

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.post(
  "/",
  upload.fields([{ name: "idFront", maxCount: 1 }, { name: "idBack", maxCount: 1 }]),
  submitApplication
);

export default router;
