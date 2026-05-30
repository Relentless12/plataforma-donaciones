const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const register = async (req, res) => {
  try {
    const { nombre, correo, password, telefono } = req.body;

    if (!nombre || !correo || !password) {
      return res.status(400).json({
        message: "Nombre, correo y contraseña son obligatorios",
      });
    }

    const [existingUser] = await pool.query(
      "SELECT id FROM usuarios WHERE correo = ?",
      [correo]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        message: "El correo ya se encuentra registrado",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO usuarios (nombre, correo, password, telefono, rol_id)
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, correo, hashedPassword, telefono || null, 2]
    );

    await pool.query(
      `INSERT INTO auditoria_logs (usuario_id, accion, modulo, descripcion)
       VALUES (?, ?, ?, ?)`,
      [
        result.insertId,
        "Registro de usuario",
        "Autenticación",
        `Usuario registrado con correo ${correo}`,
      ]
    );

    res.status(201).json({
      message: "Usuario registrado correctamente",
      userId: result.insertId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al registrar usuario",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        message: "Correo y contraseña son obligatorios",
      });
    }

    const [users] = await pool.query(
      `SELECT u.id, u.nombre, u.correo, u.password, u.estado, r.nombre AS rol
       FROM usuarios u
       INNER JOIN roles r ON u.rol_id = r.id
       WHERE u.correo = ?`,
      [correo]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Credenciales incorrectas",
      });
    }

    const user = users[0];

    if (user.estado !== "activo") {
      return res.status(403).json({
        message: "El usuario se encuentra inactivo",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Credenciales incorrectas",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        correo: user.correo,
        rol: user.rol,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    await pool.query(
      `INSERT INTO auditoria_logs (usuario_id, accion, modulo, descripcion)
       VALUES (?, ?, ?, ?)`,
      [
        user.id,
        "Inicio de sesión",
        "Autenticación",
        `Usuario inició sesión con rol ${user.rol}`,
      ]
    );

    res.json({
      message: "Inicio de sesión exitoso",
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al iniciar sesión",
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
};