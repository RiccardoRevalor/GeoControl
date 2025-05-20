/**
 * measurementsRoutes.integration.test.ts
 * Creation date: 2025-05-20
 * Last revision date: 2025-05-20
 * SWE Group 54
 */

import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController";
import {
  Measurement as MeasurementDTO,
  Measurements as MeasurementsListDTO,
  Stats as StatsDTO,
} from "@models/dto";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";

// Mock dependencies
jest.mock("@services/authService");
jest.mock("@controllers/measurementController");

describe("Measurement Routes Integration Tests", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  //
  // POST /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements
  //
  it("store measurement for a sensor - 201 Created", async () => {
    const mocked: MeasurementDTO = {
      createdAt: new Date("2025-02-18T17:00:00Z"),
      value: 1.2345,
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.storeMeasurement as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token)
      .send([mocked]);  // <— send as array

    expect(response.status).toBe(201);
    expect(measurementController.storeMeasurement).toHaveBeenCalledWith(
      "00:00:00:00:00:01",
      "00:00:00:00:00:03",
      "NET01",
      mocked
    );
  });

  it("store measurement - 400 Bad Request", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    // invalid createdAt type
    const bad1 = [{ createdAt: 12345, value: 1.23 }];
    const res1 = await request(app)
      .post(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token)
      .send(bad1);
    expect(res1.status).toBe(400);

    // invalid value type
    const bad2 = [{ createdAt: new Date("2025-02-18T17:00:00Z"), value: "NaN" }];
    const res2 = await request(app)
      .post(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token)
      .send(bad2);
    expect(res2.status).toBe(400);
  });

  it("store measurement - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );
    const mocked: MeasurementDTO = {
      createdAt: new Date("2025-02-18T17:00:00Z"),
      value: 1.2345,
    };

    const response = await request(app)
      .post(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token)
      .send([mocked]);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("store measurement - 403 Insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.storeMeasurement as jest.Mock).mockRejectedValue(
      new InsufficientRightsError("Insufficient rights")
    );

    const mocked: MeasurementDTO = {
      createdAt: new Date("2025-02-18T17:00:00Z"),
      value: 1.2345,
    };

    const response = await request(app)
      .post(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token)
      .send([mocked]);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  it("store measurement - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.storeMeasurement as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const mocked: MeasurementDTO = {
      createdAt: new Date("2025-02-18T17:00:00Z"),
      value: 1.2345,
    };

    const response = await request(app)
      .post(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token)
      .send([mocked]);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  //
  // GET /…/sensors/:sensorMac/measurements
  //
  it("get measurements for a sensor - 200 OK", async () => {
    const mockedList: MeasurementsListDTO = {
      sensorMacAddress: "00:00:00:00:00:01",
      measurements: [
        { createdAt: new Date("2025-02-18T17:00:00Z"), value: 1.23 },
      ],
      stats: undefined,
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsBySensor as jest.Mock).mockResolvedValue(
      mockedList
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockedList);
    expect(measurementController.getMeasurementsBySensor).toHaveBeenCalledWith(
      "00:00:00:00:00:01",
      "00:00:00:00:00:03",
      "NET01",
      false,    // includeOutliers default
      undefined,
      undefined
    );
  });

  it("get measurements for a sensor - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get measurements for a sensor - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsBySensor as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/measurements"
      )
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  //
  // GET /…/sensors/:sensorMac/stats
  //
  it("get stats for a sensor - 200 OK", async () => {
    const mockedStats: StatsDTO = {
      startDate: new Date("2025-02-18T15:00:00Z"),
      endDate: new Date("2025-02-18T17:00:00Z"),
      mean: 23.45,
      variance: 7.56,
      upperThreshold: 28.95,
      lowerThreshold: 17.95,
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsBySensor as jest.Mock).mockResolvedValue(
      mockedStats
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/stats"
      )
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockedStats);
    expect(measurementController.getStatsBySensor).toHaveBeenCalledWith(
      "00:00:00:00:00:01",
      "00:00:00:00:00:03",
      "NET01",
      undefined,
      undefined
    );
  });

  it("get stats for a sensor - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/stats"
      )
      .set("Authorization", token);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get stats for a sensor - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsBySensor as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/stats"
      )
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  //
  // GET /…/sensors/:sensorMac/outliers
  //
  it("get outliers for a sensor - 200 OK", async () => {
    const mocked: MeasurementsListDTO = {
      sensorMacAddress: "00:00:00:00:00:01",
      measurements: [
        {
          createdAt: new Date("2025-02-18T16:00:00Z"),
          value: 42.0,
          isOutlier: true,
        },
      ],
      stats: undefined,
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsBySensor as jest.Mock).mockResolvedValue(
      mocked
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/outliers"
      )
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mocked);
    expect(measurementController.getMeasurementsBySensor).toHaveBeenCalledWith(
      "00:00:00:00:00:01",
      "00:00:00:00:00:03",
      "NET01",
      true,
      undefined,
      undefined
    );
  });

  it("get outliers for a sensor - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/outliers"
      )
      .set("Authorization", token);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get outliers for a sensor - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsBySensor as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const response = await request(app)
      .get(
        "/api/v1/networks/NET01/gateways/00:00:00:00:00:03/sensors/00:00:00:00:00:01/outliers"
      )
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  //
  // GET /networks/:networkCode/measurements
  //
  it("get measurements for a network - 200 OK", async () => {
    const mockedList: MeasurementsListDTO[] = [
      { sensorMacAddress: "00:00:00:00:00:01", measurements: [], stats: undefined },
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsByNetwork as jest.Mock).mockResolvedValue(
      mockedList
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/measurements")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockedList);
    expect(measurementController.getMeasurementsByNetwork).toHaveBeenCalledWith(
      "NET01",
      false,
      undefined,
      undefined,
      undefined
    );
  });

  it("get measurements for a network - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/measurements")
      .set("Authorization", token);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get measurements for a network - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsByNetwork as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/measurements")
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  //
  // GET /networks/:networkCode/stats
  //
  it("get stats for a network - 200 OK", async () => {
    const mockedStatsList: StatsDTO[] = [
      {
        startDate: new Date("2025-02-18T15:00:00Z"),
        endDate: new Date("2025-02-18T17:00:00Z"),
        mean: 10,
        variance: 2,
        upperThreshold: 12,
        lowerThreshold: 8,
      },
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsbyNetwork as jest.Mock).mockResolvedValue(
      mockedStatsList
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/stats")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockedStatsList);
    expect(measurementController.getStatsbyNetwork).toHaveBeenCalledWith(
      "NET01",
      undefined,
      undefined
    );
  });

  it("get stats for a network - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/stats")
      .set("Authorization", token);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get stats for a network - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsbyNetwork as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/stats")
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  //
  // GET /networks/:networkCode/outliers
  //
  it("get outliers for a network - 200 OK", async () => {
    const mockedList: MeasurementsListDTO[] = [
      {
        sensorMacAddress: "00:00:00:00:00:01",
        measurements: [
          {
            createdAt: new Date("2025-02-18T16:00:00Z"),
            value: 42.0,
            isOutlier: true,
          },
        ],
        stats: undefined,
      },
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsByNetwork as jest.Mock).mockResolvedValue(
      mockedList
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/outliers")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockedList);
    expect(measurementController.getMeasurementsByNetwork).toHaveBeenCalledWith(
      "NET01",
      true,
      undefined,
      undefined,
      undefined
    );
  });

  it("get outliers for a network - 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockRejectedValue(
      new UnauthorizedError("Unauthorized")
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/outliers")
      .set("Authorization", token);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get outliers for a network - 404 Not Found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsByNetwork as jest.Mock).mockRejectedValue(
      new NotFoundError("Entity not found")
    );

    const response = await request(app)
      .get("/api/v1/networks/NET01/outliers")
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });
});
