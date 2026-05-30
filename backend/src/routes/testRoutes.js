const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/db", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT NOW() AS fecha_actual");

    res.json({
      message: "Conexión a MySQL exitosa",
      data: rows[0],
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al conectar con la base de datos",
      error: error.message,
    });
  }
});

module.exports = router;