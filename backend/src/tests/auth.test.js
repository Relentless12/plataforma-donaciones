const request = require("supertest");
const app = require("../app");

describe("Pruebas de autenticación", () => {
  test("POST /api/auth/login debe rechazar credenciales vacías", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Correo y contraseña son obligatorios");
  });

  test("POST /api/auth/login debe rechazar credenciales incorrectas", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        correo: "noexiste@donaciones.com",
        password: "incorrecta",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Credenciales incorrectas");
  });
});