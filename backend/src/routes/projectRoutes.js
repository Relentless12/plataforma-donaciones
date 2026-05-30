const express = require("express");
const {
  createProject,
  getProjects,
  getProjectById,
} = require("../controllers/projectController");

const { verifyToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyToken, getProjects);
router.get("/:id", verifyToken, getProjectById);

router.post(
  "/",
  verifyToken,
  allowRoles("Administrador"),
  createProject
);

module.exports = router;