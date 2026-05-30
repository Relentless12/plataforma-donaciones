const pool = require("../config/db");

const createDonation = async (req, res) => {
  try {
    const { proyecto_id, monto } = req.body;

    if (!proyecto_id || !monto) {
      return res.status(400).json({
        message: "El proyecto y el monto son obligatorios",
      });
    }

    if (Number(monto) <= 0) {
      return res.status(400).json({
        message: "El monto debe ser mayor a cero",
      });
    }

    const [projects] = await pool.query(
      "SELECT id, nombre, estado FROM proyectos WHERE id = ?",
      [proyecto_id]
    );

    if (projects.length === 0) {
      return res.status(404).json({
        message: "El proyecto seleccionado no existe",
      });
    }

    if (projects[0].estado !== "activo") {
      return res.status(400).json({
        message: "El proyecto seleccionado no se encuentra activo",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO donaciones (usuario_id, proyecto_id, monto)
       VALUES (?, ?, ?)`,
      [req.user.id, proyecto_id, monto]
    );

    await pool.query(
      `INSERT INTO auditoria_logs (usuario_id, accion, modulo, descripcion)
       VALUES (?, ?, ?, ?)`,
      [
        req.user.id,
        "Registro de donación",
        "Gestión de Donaciones",
        `Donación registrada al proyecto ${projects[0].nombre} por monto Q${monto}`,
      ]
    );

    res.status(201).json({
      message: "Donación registrada correctamente",
      donationId: result.insertId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al registrar donación",
      error: error.message,
    });
  }
};

const getDonationHistory = async (req, res) => {
  try {
    const [donations] = await pool.query(
      `SELECT 
          d.id,
          d.monto,
          d.estado,
          d.fecha_donacion,
          p.nombre AS proyecto,
          p.descripcion AS descripcion_proyecto
       FROM donaciones d
       INNER JOIN proyectos p ON d.proyecto_id = p.id
       WHERE d.usuario_id = ?
       ORDER BY d.fecha_donacion DESC`,
      [req.user.id]
    );

    res.json({
      message: "Historial de donaciones obtenido correctamente",
      data: donations,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener historial de donaciones",
      error: error.message,
    });
  }
};

const getAllDonations = async (req, res) => {
  try {
    const [donations] = await pool.query(
      `SELECT 
          d.id,
          d.monto,
          d.estado,
          d.fecha_donacion,
          u.nombre AS donante,
          u.correo,
          p.nombre AS proyecto
       FROM donaciones d
       INNER JOIN usuarios u ON d.usuario_id = u.id
       INNER JOIN proyectos p ON d.proyecto_id = p.id
       ORDER BY d.fecha_donacion DESC`
    );

    res.json({
      message: "Listado general de donaciones obtenido correctamente",
      data: donations,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener donaciones",
      error: error.message,
    });
  }
};

module.exports = {
  createDonation,
  getDonationHistory,
  getAllDonations,
};