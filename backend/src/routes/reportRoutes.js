const express = require("express");
const {
  getDashboard,
  getReportByProject,
  getReportByDates,
  getAuditLogs,
} = require("../controllers/reportController");

const { verifyToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/dashboard",
  verifyToken,
  allowRoles("Administrador", "Auditor"),
  getDashboard
);

router.get(
  "/projects",
  verifyToken,
  allowRoles("Administrador", "Auditor"),
  getReportByProject
);

router.get(
  "/dates",
  verifyToken,
  allowRoles("Administrador", "Auditor"),
  getReportByDates
);

router.get(
  "/logs",
  verifyToken,
  allowRoles("Administrador", "Auditor"),
  getAuditLogs
);

module.exports = router;