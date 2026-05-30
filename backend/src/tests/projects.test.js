const request = require("supertest");
const app = require("../app");

describe("Pruebas de proyectos", () => {
  test("GET /api/projects debe rechazar acceso sin token", async () => {
    const response = await request(app).get("/api/projects");

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Token no proporcionado");
  });

  test("POST /api/projects debe rechazar acceso sin token", async () => {
    const response = await request(app)
      .post("/api/projects")
      .send({
        nombre: "Proyecto de prueba",
        descripcion: "Descripción del proyecto de prueba",
        meta_recaudacion: 1000,
        estado: "activo",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Token no proporcionado");
  });
});