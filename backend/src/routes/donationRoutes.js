const express = require("express");
const {
  createDonation,
  getDonationHistory,
  getAllDonations,
} = require("../controllers/donationController");

const { verifyToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  verifyToken,
  allowRoles("Donante", "Administrador"),
  createDonation
);

router.get("/history", verifyToken, getDonationHistory);

router.get(
  "/",
  verifyToken,
  allowRoles("Administrador", "Auditor"),
  getAllDonations
);

module.exports = router;