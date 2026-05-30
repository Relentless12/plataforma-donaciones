const pool = require("../config/db");

const getDashboard = async (req, res) => {
  try {
    const [[totalDonaciones]] = await pool.query(
      "SELECT COALESCE(SUM(monto), 0) AS total FROM donaciones WHERE estado = 'registrada'"
    );

    const [[cantidadDonaciones]] = await pool.query(
      "SELECT COUNT(*) AS total FROM donaciones WHERE estado = 'registrada'"
    );

    const [[cantidadProyectos]] = await pool.query(
      "SELECT COUNT(*) AS total FROM proyectos WHERE estado = 'activo'"
    );

    const [[cantidadUsuarios]] = await pool.query(
      "SELECT COUNT(*) AS total FROM usuarios WHERE estado = 'activo'"
    );

    const [donacionesPorProyecto] = await pool.query(
      `SELECT 
          p.nombre AS proyecto,
          COALESCE(SUM(d.monto), 0) AS total_recaudado,
          COUNT(d.id) AS cantidad_donaciones
       FROM proyectos p
       LEFT JOIN donaciones d 
          ON p.id = d.proyecto_id AND d.estado = 'registrada'
       GROUP BY p.id, p.nombre
       ORDER BY total_recaudado DESC`
    );

    res.json({
      message: "Dashboard obtenido correctamente",
      data: {
        totalDonaciones: totalDonaciones.total,
        cantidadDonaciones: cantidadDonaciones.total,
        cantidadProyectos: cantidadProyectos.total,
        cantidadUsuarios: cantidadUsuarios.total,
        donacionesPorProyecto,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener dashboard",
      error: error.message,
    });
  }
};

const getReportByProject = async (req, res) => {
  try {
    const [report] = await pool.query(
      `SELECT 
          p.id,
          p.nombre AS proyecto,
          p.meta_recaudacion,
          COALESCE(SUM(d.monto), 0) AS total_recaudado,
          COUNT(d.id) AS cantidad_donaciones
       FROM proyectos p
       LEFT JOIN donaciones d 
          ON p.id = d.proyecto_id AND d.estado = 'registrada'
       GROUP BY p.id, p.nombre, p.meta_recaudacion
       ORDER BY total_recaudado DESC`
    );

    res.json({
      message: "Reporte por proyecto obtenido correctamente",
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al generar reporte por proyecto",
      error: error.message,
    });
  }
};

const getReportByDates = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    if (!fecha_inicio || !fecha_fin) {
      return res.status(400).json({
        message: "Debe proporcionar fecha_inicio y fecha_fin",
      });
    }

    const [report] = await pool.query(
      `SELECT 
          d.id,
          d.monto,
          d.estado,
          d.fecha_donacion,
          u.nombre AS donante,
          p.nombre AS proyecto
       FROM donaciones d
       INNER JOIN usuarios u ON d.usuario_id = u.id
       INNER JOIN proyectos p ON d.proyecto_id = p.id
       WHERE DATE(d.fecha_donacion) BETWEEN ? AND ?
       ORDER BY d.fecha_donacion DESC`,
      [fecha_inicio, fecha_fin]
    );

    res.json({
      message: "Reporte por rango de fechas obtenido correctamente",
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al generar reporte por fechas",
      error: error.message,
    });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const [logs] = await pool.query(
      `SELECT 
          l.id,
          l.accion,
          l.modulo,
          l.descripcion,
          l.fecha,
          u.nombre AS usuario,
          u.correo
       FROM auditoria_logs l
       LEFT JOIN usuarios u ON l.usuario_id = u.id
       ORDER BY l.fecha DESC
       LIMIT 100`
    );

    res.json({
      message: "Logs del sistema obtenidos correctamente",
      data: logs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener logs del sistema",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboard,
  getReportByProject,
  getReportByDates,
  getAuditLogs,
};