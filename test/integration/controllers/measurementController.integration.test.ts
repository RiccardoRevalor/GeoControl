/**
 * measurementController.integration.test.ts
 * Creation date: 2025-05-19
 * Last revision date: 2025-05-20
 * SWE Group 54
 */

import * as measurementController from "@controllers/measurementController";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats } from "@models/dto/Stats";
import { Measurement } from "@dto/Measurement";
import { MeasurementRepository } from "@repositories/MeasurementRepository";

// Mock the MeasurementRepository
jest.mock("@repositories/MeasurementRepository");

describe("MeasurementController integration", () => {

  it("getMeasurementsByNetwork - no measurements", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork(
      "net1",
      false,
      [],
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("net1", [], undefined, undefined);
    expect(result).toBeDefined();
    expect(result).toHaveLength(0);
  });

    it("getMeasurementsByNetwork - no measurements - undefined", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork(
      "net1",
      undefined,
      [],
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("net1", [], undefined, undefined);
    expect(result).toBeDefined();
    expect(result).toHaveLength(0);
  });

  it("getMeasurementsByNetwork - with multiple measurements", async () => {
    const date1 = new Date("2025-05-15T08:00:00.000Z");
    const date2 = new Date("2025-05-15T09:00:00.000Z");

    const fakeDAO1: MeasurementDAO = ({
      id: 1,
      createdAt: date1,
      value: 10,
      sensor: { sensorMac: "sensorA" }
    } as unknown) as MeasurementDAO;

    const fakeDAO2: MeasurementDAO = ({
      id: 2,
      createdAt: date2,
      value: 20,
      sensor: { sensorMac: "sensorA" }
    } as unknown) as MeasurementDAO;

    const mockGet = jest.fn().mockResolvedValue([fakeDAO1, fakeDAO2]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork(
      "net1",
      false,
      ["sensorA"],
      date1,
      date2
    );

    expect(mockGet).toHaveBeenCalledWith("net1", ["sensorA"], date1, date2);
    expect(result).toHaveLength(1);

    const group = result[0];
    expect(group.sensorMacAddress).toEqual("sensorA");
    expect(group.measurements).toHaveLength(2);
    expect(group.measurements[0].createdAt).toEqual(date1);
    expect(group.measurements[0].value).toEqual(10);
    expect(group.measurements[1].createdAt).toEqual(date2);
    expect(group.measurements[1].value).toEqual(20);

    const stats = group.stats;
    expect(stats.mean).toEqual(15);
    expect(stats.variance).toEqual(50);
    expect(stats.lowerThreshold).toBeCloseTo(15 - 2 * Math.sqrt(50));
    expect(stats.upperThreshold).toBeCloseTo(15 + 2 * Math.sqrt(50));
  });

  it("getMeasurementsByNetwork - filters out non-outliers when onlyOutliers=true", async () => {
    const date = new Date("2025-05-20T00:00:00.000Z");
    const normal: MeasurementDAO = {
      id: 1,
      createdAt: date,
      value: 10,
      sensor: { sensorMac: "sensorA" }
    } as any;
    const outlier: MeasurementDAO = {
      id: 2,
      createdAt: date,
      value: 999,
      sensor: { sensorMac: "sensorA" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([normal, outlier]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork(
      "netX",
      true,
      ["sensorA"],
      date,
      date
    );

    expect(mockGet).toHaveBeenCalledWith("netX", ["sensorA"], date, date);
    // controller still returns the sensor group, but with filtered measurements
    expect(result).toHaveLength(1);
    expect(result[0].measurements).toHaveLength(0);
  });

  it("getStatsbyNetwork - no stats", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getStatsbyNetwork(
      "net1",
      [],
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("net1", [], undefined, undefined);
    expect(result).toBeDefined();
    expect(result).toHaveLength(0);
  });

  it("getStatsbyNetwork - with stats for one sensor", async () => {
    const date1 = new Date("2025-05-15T10:00:00.000Z");
    const fakeDAO: MeasurementDAO = ({
      id: 1,
      createdAt: date1,
      value: 5,
      sensor: { sensorMac: "sensorB" }
    } as unknown) as MeasurementDAO;

    const mockGet = jest.fn().mockResolvedValue([fakeDAO]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getStatsbyNetwork(
      "net1",
      ["sensorB"],
      date1,
      date1
    );

    expect(result).toHaveLength(1);
    const stats: Stats = result[0];
    expect(stats.mean).toEqual(5);
    expect(stats.variance).toEqual(0);
    expect(stats.lowerThreshold).toEqual(5);
    expect(stats.upperThreshold).toEqual(5);
  });

  it("getMeasurementsBySensor - no measurements", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorX",
      "gwX",
      "netX",
      false,
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("netX", "gwX", "sensorX", undefined, undefined);
    expect(result).toBeDefined();
    expect(result.measurements).toHaveLength(0);
  });

  it("getMeasurementsBySensor - returns measurements when onlyOutliers=false", async () => {
    const date1 = new Date("2025-05-16T12:00:00.000Z");
    const dao1: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 100,
      sensor: { sensorMac: "sensorY" }
    } as any;
    const dao2: MeasurementDAO = {
      id: 2,
      createdAt: date1,
      value: 200,
      sensor: { sensorMac: "sensorY" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao1, dao2]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorY",
      "gwY",
      "netY",
      false,
      date1,
      date1
    );

    expect(result.measurements).toHaveLength(2);
    expect(result.measurements.map(m => m.value)).toEqual([100, 200]);
  });

  it("getMeasurementsBySensor - filters out non-outliers when onlyOutliers=true", async () => {
    const date1 = new Date("2025-05-16T12:00:00.000Z");
    const dao: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 100,
      sensor: { sensorMac: "sensorY" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorY",
      "gwY",
      "netY",
      true,
      date1,
      date1
    );

    expect(result.measurements).toHaveLength(0);
  });


  it("getMeasurementsBySensor - returns measurements when onlyOutliers= undefined", async () => {
    const date1 = new Date("2025-05-16T12:00:00.000Z");
    const dao1: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 100,
      sensor: { sensorMac: "sensorY" }
    } as any;
    const dao2: MeasurementDAO = {
      id: 2,
      createdAt: date1,
      value: 200,
      sensor: { sensorMac: "sensorY" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao1, dao2]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorY",
      "gwY",
      "netY",
      undefined,
      date1,
      date1
    );

    expect(result.measurements).toHaveLength(2);
    expect(result.measurements.map(m => m.value)).toEqual([100, 200]);
  });

  it("getStatsBySensor - no stats", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getStatsBySensor(
      "sensorZ",
      "gwZ",
      "netZ",
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("netZ", "gwZ", "sensorZ", undefined, undefined);
    expect(result.mean).toEqual(0);
    expect(result.variance).toEqual(0);
    expect(result.lowerThreshold).toEqual(-Infinity);
    expect(result.upperThreshold).toEqual(Infinity);
  });

  it("getStatsBySensor - with one measurement", async () => {
    const date1 = new Date("2025-05-17T14:00:00.000Z");
    const fakeDAO: MeasurementDAO = ({
      id: 1,
      createdAt: date1,
      value: 50,
      sensor: { sensorMac: "sensorW" }
    } as unknown) as MeasurementDAO;

    const mockGet = jest.fn().mockResolvedValue([fakeDAO]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getStatsBySensor(
      "sensorW",
      "gwW",
      "netW",
      date1,
      date1
    );

    expect(result.mean).toEqual(50);
    expect(result.variance).toEqual(0);
    expect(result.lowerThreshold).toEqual(50);
    expect(result.upperThreshold).toEqual(50);
  });

  it("storeMeasurement - calls repository correctly", async () => {
    const fakeMeasurement: Measurement = {
      createdAt: new Date("2025-05-18T15:00:00.000Z"),
      value: 75,
      isOutlier: false
    };

    const mockCreate = jest.fn();
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      createMeasurement: mockCreate
    }));

    await measurementController.storeMeasurement(
      "sensorM",
      "gwM",
      "netM",
      fakeMeasurement
    );

    expect(mockCreate).toHaveBeenCalledWith(
      "netM",
      "gwM",
      "sensorM",
      fakeMeasurement.createdAt,
      fakeMeasurement.value
    );
  });

});
