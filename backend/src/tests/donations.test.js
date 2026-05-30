const request = require("supertest");
const app = require("../app");

describe("Pruebas de donaciones", () => {
  test("POST /api/donations debe rechazar acceso sin token", async () => {
    const response = await request(app)
      .post("/api/donations")
      .send({
        proyecto_id: 1,
        monto: 100,
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Token no proporcionado");
  });

  test("GET /api/donations/history debe rechazar acceso sin token", async () => {
    const response = await request(app).get("/api/donations/history");

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Token no proporcionado");
  });
});