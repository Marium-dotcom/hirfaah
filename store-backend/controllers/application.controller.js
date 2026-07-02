import { sendApplicationNotification } from "../utils/mailer.js";

export const submitApplication = async (req, res, next) => {
  try {
    const { fullName, email, phone, nationalId, city, storeName, craftCategory, storeDescription } = req.body;

    if (!fullName || !email || !phone || !nationalId || !storeName) {
      return res.status(400).json({ success: false, message: "Required fields are missing" });
    }

    const files = [req.files?.idFront?.[0], req.files?.idBack?.[0]];

    await sendApplicationNotification(
      { fullName, email, phone, nationalId, city, storeName, craftCategory, storeDescription },
      files
    );

    return res.status(200).json({ success: true, message: "Application submitted successfully" });
  } catch (error) {
    next(error);
  }
};
