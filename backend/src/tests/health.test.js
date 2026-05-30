const request = require("supertest");
const app = require("../app");

describe("Pruebas básicas del backend", () => {
  test("GET / debe responder con mensaje de API funcionando", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe(
      "API Plataforma de Donaciones funcionando correctamente"
    );
  });

  test("GET /api/health debe responder estado OK", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("OK");
    expect(response.body.service).toBe("Backend Plataforma de Donaciones");
  });
});