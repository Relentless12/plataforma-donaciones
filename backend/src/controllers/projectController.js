const pool = require("../config/db");

const createProject = async (req, res) => {
  try {
    const { nombre, descripcion, meta_recaudacion, estado } = req.body;

    if (!nombre || !descripcion) {
      return res.status(400).json({
        message: "Nombre y descripción son obligatorios",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO proyectos (nombre, descripcion, meta_recaudacion, estado)
       VALUES (?, ?, ?, ?)`,
      [
        nombre,
        descripcion,
        meta_recaudacion || 0,
        estado || "activo",
      ]
    );

    await pool.query(
      `INSERT INTO auditoria_logs (usuario_id, accion, modulo, descripcion)
       VALUES (?, ?, ?, ?)`,
      [
        req.user.id,
        "Creación de proyecto",
        "Gestión de Proyectos",
        `Se creó el proyecto: ${nombre}`,
      ]
    );

    res.status(201).json({
      message: "Proyecto creado correctamente",
      projectId: result.insertId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al crear proyecto",
      error: error.message,
    });
  }
};

const getProjects = async (req, res) => {
  try {
    const [projects] = await pool.query(
      `SELECT id, nombre, descripcion, meta_recaudacion, estado, fecha_creacion
       FROM proyectos
       WHERE estado = 'activo'
       ORDER BY fecha_creacion DESC`
    );

    res.json({
      message: "Listado de proyectos obtenido correctamente",
      data: projects,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener proyectos",
      error: error.message,
    });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const [projects] = await pool.query(
      `SELECT id, nombre, descripcion, meta_recaudacion, estado, fecha_creacion
       FROM proyectos
       WHERE id = ?`,
      [id]
    );

    if (projects.length === 0) {
      return res.status(404).json({
        message: "Proyecto no encontrado",
      });
    }

    res.json({
      message: "Proyecto obtenido correctamente",
      data: projects[0],
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener proyecto",
      error: error.message,
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
};