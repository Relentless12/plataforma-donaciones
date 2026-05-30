CREATE DATABASE IF NOT EXISTS plataforma_donaciones;
USE plataforma_donaciones;

CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150)
);

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    rol_id INT NOT NULL,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE proyectos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT NOT NULL,
    meta_recaudacion DECIMAL(10,2) DEFAULT 0.00,
    estado ENUM('activo', 'inactivo', 'finalizado') DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE donaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    proyecto_id INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    estado ENUM('registrada', 'anulada') DEFAULT 'registrada',
    fecha_donacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (proyecto_id) REFERENCES proyectos(id)
);

CREATE TABLE reportes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    descripcion TEXT,
    fecha_inicio DATE,
    fecha_fin DATE,
    creado_por INT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (creado_por) REFERENCES usuarios(id)
);

CREATE TABLE auditoria_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    accion VARCHAR(150) NOT NULL,
    modulo VARCHAR(80) NOT NULL,
    descripcion TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE configuracion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_organizacion VARCHAR(120) NOT NULL,
    correo_contacto VARCHAR(100),
    telefono_contacto VARCHAR(20),
    direccion TEXT,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO roles (nombre, descripcion) VALUES
('Administrador', 'Usuario con acceso completo a la administración del sistema'),
('Donante', 'Usuario que puede registrar donaciones y consultar información'),
('Auditor', 'Usuario encargado de revisar reportes y trazabilidad');

INSERT INTO usuarios (nombre, correo, password, telefono, rol_id) VALUES
('Administrador General', 'admin@donaciones.com', '$2a$10$wHhjqgVHkBBxbn83kdVs0ePX2BjBvFSUclrbpmSnMrjrHDOZFgiAq', '00000000', 1),
('Donante Prueba', 'donante@donaciones.com', '$2a$10$wHhjqgVHkBBxbn83kdVs0ePX2BjBvFSUclrbpmSnMrjrHDOZFgiAq', '11111111', 2),
('Auditor Prueba', 'auditor@donaciones.com', '$2a$10$wHhjqgVHkBBxbn83kdVs0ePX2BjBvFSUclrbpmSnMrjrHDOZFgiAq', '22222222', 3);

INSERT INTO proyectos (nombre, descripcion, meta_recaudacion, estado) VALUES
('Alimentación Comunitaria', 'Proyecto destinado a apoyar con alimentos a familias de escasos recursos.', 10000.00, 'activo'),
('Educación para Niños', 'Proyecto enfocado en útiles escolares, becas y apoyo educativo.', 15000.00, 'activo'),
('Salud y Medicamentos', 'Proyecto para apoyar gastos médicos y compra de medicamentos.', 20000.00, 'activo');

INSERT INTO configuracion (nombre_organizacion, correo_contacto, telefono_contacto, direccion) VALUES
('Fundación Transparencia Guatemala', 'contacto@fundacion.org', '55550000', 'Ciudad de Guatemala');